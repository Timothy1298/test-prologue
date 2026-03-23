% HTTP-facing session service for the career interview expert system.

:- module(api_service, [
    clear_session/2,
    apply_clarification_answers/3,
    get_clarifications/2,
    get_recommendations/2,
    get_reflection/2,
    query_next_question/2,
    submit_answer/4
]).

:- use_module(explanation).
:- use_module(family_inference).
:- use_module(interpreter).
:- use_module(knowledge_base).
:- use_module(profile).
:- use_module(specialization_inference).
:- use_module(utils).

:- dynamic session_state/2.
:- meta_predicate with_session(+, 0).

query_next_question(SessionId, Response) :-
    with_session(SessionId,
        (   next_base_question(QuestionId)
        ->  question_payload(QuestionId, Response)
        ;   Response = json{complete:true}
        )).

submit_answer(SessionId, QuestionId, Answer, Response) :-
    with_session(SessionId,
        submit_answer_response(QuestionId, Answer, Response)).

get_reflection(SessionId, Response) :-
    with_session(SessionId, get_reflection_payload(Response)).

get_clarifications(SessionId, Response) :-
    with_session(SessionId,
        (   clarification_limit_reached
        ->  Response = []
        ;   findall(Question, clarification_payload(Question), Response)
        )).

apply_clarification_answers(SessionId, Answers, Response) :-
    with_session(SessionId,
        (   apply_clarification_items(Answers),
            get_reflection_payload(Reflection),
            Response = json{ok:true, reflection:Reflection}
        )).

get_recommendations(SessionId, Response) :-
    with_session(SessionId,
        recommendation_payload(Response)).

clear_session(SessionId, Response) :-
    with_mutex(api_session,
        (   retractall(session_state(SessionId, _)),
            Response = json{ok:true}
        )).

with_session(SessionId, Goal) :-
    with_mutex(api_session,
        (   load_session(SessionId),
            call(Goal),
            save_session(SessionId)
        )).

load_session(SessionId) :-
    (   retract(session_state(SessionId, State))
    ->  restore_profile_state(State)
    ;   reset_profile
    ).

save_session(SessionId) :-
    current_profile_state(State),
    assertz(session_state(SessionId, State)).

next_base_question(QuestionId) :-
    base_question_ids(BaseQuestions),
    member(QuestionId, BaseQuestions),
    \+ question_answered(QuestionId),
    !.

base_questions_complete :-
    base_question_ids(BaseQuestions),
    forall(member(QuestionId, BaseQuestions), question_answered(QuestionId)).

commit_answer(QuestionId, Answer, FinalFacts) :-
    catch(interpret_response(QuestionId, Answer, Result), _, Result = unresolved),
    current_snapshot(Snapshot),
    normalize_commit_result(QuestionId, Result, FinalFacts),
    record_answer(QuestionId, Answer, FinalFacts, Snapshot).

submit_answer_response(QuestionId, Answer, Response) :-
    catch(interpret_response(QuestionId, Answer, Result), _, Result = unresolved),
    submit_interpretation_response(QuestionId, Answer, Result, Response).

submit_interpretation_response(QuestionId, Answer, understood(Facts), Response) :-
    current_snapshot(Snapshot),
    record_answer(QuestionId, Answer, Facts, Snapshot),
    acknowledgment_for(Facts, Ack),
    committed_answer_response(Ack, Response).
submit_interpretation_response(_, _, clarify(PreFacts, Prompt), Response) :-
    clarification_acknowledgment_for(PreFacts, Ack),
    facts_to_labels(PreFacts, PartialLabels),
    Response = json{
        acknowledgment:Ack,
        complete:false,
        needsClarification:true,
        clarificationPrompt:Prompt,
        partialUnderstanding:PartialLabels
    }.
submit_interpretation_response(QuestionId, Answer, unresolved, Response) :-
    current_snapshot(Snapshot),
    normalize_commit_result(QuestionId, unresolved, Facts),
    record_answer(QuestionId, Answer, Facts, Snapshot),
    acknowledgment_for(Facts, Ack),
    committed_answer_response(Ack, Response).

committed_answer_response(Ack, Response) :-
    get_reflection_payload(Reflection),
    (   base_questions_complete
    ->  Response = Reflection.put(json{
            acknowledgment:Ack,
            complete:true,
            needsClarification:false,
            reflection:Reflection
        })
    ;   Response = json{
            acknowledgment:Ack,
            complete:false,
            needsClarification:false,
            reflection:Reflection
        }
    ).

normalize_commit_result(_, understood(Facts), Facts) :-
    !.
normalize_commit_result(QuestionId, clarify(PreFacts, _), FinalFacts) :-
    append(PreFacts, [fact(uncertainty, uncertain_about(QuestionId))], Combined),
    unique_items(Combined, FinalFacts),
    !.
normalize_commit_result(QuestionId, unresolved, [fact(uncertainty, uncertain_about(QuestionId))]).

acknowledgment_for(Facts, Message) :-
    phrase_for_facts(Facts, Message),
    !.
acknowledgment_for(_, 'Got it. That gives me another useful signal.').

clarification_acknowledgment_for([], 'I need one more detail before I can interpret that reliably.').
clarification_acknowledgment_for(Facts, Message) :-
    phrase_for_facts(Facts, Base),
    format(atom(Message), '~w I need one more detail before I commit that answer.', [Base]).

phrase_for_facts(Facts, 'That strengthens a technical and problem-solving direction.') :-
    member(fact(preference, prefers(technical_systems)), Facts),
    !.
phrase_for_facts(Facts, 'That helps me narrow what kind of work you naturally enjoy.') :-
    member(fact(preference, prefers(_)), Facts),
    !.
phrase_for_facts(Facts, 'That matters because your exclusions can rule out otherwise possible paths.') :-
    member(fact(exclusion, excludes(_)), Facts),
    !.
phrase_for_facts(Facts, 'That gives me a clearer picture of your background.') :-
    member(fact(experience, _), Facts),
    !.
phrase_for_facts(Facts, 'That helps me understand the evidence more clearly.') :-
    member(fact(academic, _), Facts),
    !.

question_payload(QuestionId, Payload) :-
    question_prompt(QuestionId, Text),
    question_why(QuestionId, Why),
    question_examples(QuestionId, ExamplesText),
    Payload = json{
        id:QuestionId,
        text:Text,
        why:Why,
        examples:[ExamplesText]
    }.

clarification_payload(Payload) :-
    next_clarification_question(QuestionId),
    question_menu_options(QuestionId, Options),
    option_payloads(Options, OptionPayloads),
    question_prompt(QuestionId, Text),
    Payload = json{
        id:QuestionId,
        text:Text,
        options:OptionPayloads
    }.

option_payloads([], []).
option_payloads([option(Key, Label)|Rest], [json{key:Key, label:Label}|Payloads]) :-
    option_payloads(Rest, Payloads).

apply_clarification_items([]).
apply_clarification_items([Item|Rest]) :-
    apply_clarification_item(Item),
    apply_clarification_items(Rest).

apply_clarification_item(_{questionId:QuestionId, optionKeys:OptionKeys}) :-
    !,
    current_snapshot(Snapshot),
    menu_selection_facts(QuestionId, OptionKeys, Facts),
    record_answer(QuestionId, api_clarification, Facts, Snapshot).
apply_clarification_item(QuestionId-OptionKeys) :-
    current_snapshot(Snapshot),
    menu_selection_facts(QuestionId, OptionKeys, Facts),
    record_answer(QuestionId, api_clarification, Facts, Snapshot).

clarification_limit_reached :-
    clarification_count(Count),
    Count >= 5.

clarification_count(Count) :-
    findall(QuestionId,
        ( clarification_question_id(QuestionId),
          question_answered(QuestionId)
        ),
        QuestionIds),
    length(QuestionIds, Count).

clarification_question_id(games_interest_clarification).
clarification_question_id(crowded_environment_clarification).
clarification_question_id(biology_nonhospital_clarification).
clarification_question_id(strongest_subjects).
clarification_question_id(enjoyed_subjects).
clarification_question_id(difficult_subjects).
clarification_question_id(activities_and_projects).
clarification_question_id(behaviours_and_roles).
clarification_question_id(work_style_preferences).
clarification_question_id(preferred_environments).
clarification_question_id(motivations).
clarification_question_id(computing_narrowing).
clarification_question_id(engineering_narrowing).
clarification_question_id(health_narrowing).
clarification_question_id(education_narrowing).
clarification_question_id(business_narrowing).
clarification_question_id(media_narrowing).
clarification_question_id(public_service_narrowing).
clarification_question_id(community_narrowing).
clarification_question_id(creative_narrowing).

get_reflection_payload(Response) :-
    findall(Label, profile_understood_label(Label), Understood0),
    sort(Understood0, Understood),
    findall(Label, unclear_label(Label), Unclear0),
    sort(Unclear0, Unclear),
    current_direction_summary(Direction),
    Response = json{
        understood:Understood,
        unclear:Unclear,
        direction:Direction
    }.

profile_understood_label(Label) :-
    profile_fact(Category, Token),
    Category \= uncertainty,
    token_to_label(Category, Token, Label).

unclear_label(Label) :-
    profile_fact(uncertainty, Token),
    uncertainty_to_label(Token, Label).
unclear_label(Label) :-
    pending_gap_question(QuestionId),
    question_prompt(QuestionId, Label).

current_direction_summary(Direction) :-
    ranked_families([family_assessment(Family, Score, _, _, _, _, _)|_]),
    Score > 0,
    family_label(Family, Label),
    format(atom(Direction), 'Current strongest direction: ~w.', [Label]),
    !.
current_direction_summary('Current strongest direction is still unclear.').

recommendation_payload(Response) :-
    candidate_families(Families),
    (   Families = []
    ->  Response = json{
            primary:null,
            secondary:null,
            tertiary:null,
            insufficientEvidence:true
        }
    ;   specialization_recommendations(Families, Primary, Secondary),
        Primary \= none,
        recommendation_dict(Primary, PrimaryDict),
        recommendation_dict_or_null(Secondary, SecondaryDict),
        tertiary_recommendation(Families, Primary, Secondary, Tertiary),
        recommendation_dict_or_null(Tertiary, TertiaryDict),
        Response = json{
            primary:PrimaryDict,
            secondary:SecondaryDict,
            tertiary:TertiaryDict,
            insufficientEvidence:false
        }
    ;   Response = json{
            primary:null,
            secondary:null,
            tertiary:null,
            insufficientEvidence:true
        }
    ).

recommendation_dict(career_assessment(Career, Family, Score, _, _, Confidence, Positive, Negative), Dict) :-
    career_label(Career, CareerLabel),
    family_label(Family, FamilyLabel),
    career_overview(Career, Overview),
    confidence_text(Confidence, ConfidenceText),
    reasoning_labels(Positive, 3, Reasoning),
    concern_labels(Negative, 2, Concerns),
    recommendation_score(Score, Percent),
    validation_steps(Career, FamilyLabel, ValidationSteps),
    Dict = json{
        family:FamilyLabel,
        specialization:CareerLabel,
        overview:Overview,
        confidence:ConfidenceText,
        score:Percent,
        reasoning:Reasoning,
        concerns:Concerns,
        validationSteps:ValidationSteps
    }.

recommendation_dict_or_null(none, null) :-
    !.
recommendation_dict_or_null(Assessment, Dict) :-
    recommendation_dict(Assessment, Dict).

recommendation_score(Score, Percent) :-
    Raw is Score * 5,
    (   Raw > 100 -> Percent = 100
    ;   Raw < 0 -> Percent = 0
    ;   Percent = Raw
    ).

confidence_text(strong_fit, 'Strong fit').
confidence_text(moderate_fit, 'Moderate fit').
confidence_text(possible_fit, 'Possible fit').

reasoning_labels(Matches, Count, Labels) :-
    first_n(Matches, Count, TopMatches),
    findall(Reason, member(match(_, _, _, Reason), TopMatches), RawLabels),
    (   RawLabels = []
    ->  Labels = ['Evidence is still limited, so treat this as a tentative direction.']
    ;   Labels = RawLabels
    ).

concern_labels(Matches, Count, Labels) :-
    first_n(Matches, Count, TopMatches),
    findall(Reason, member(match(_, _, _, Reason), TopMatches), RawLabels),
    (   RawLabels = []
    ->  Labels = ['No major mismatch surfaced from the evidence collected so far.']
    ;   Labels = RawLabels
    ).

validation_steps(Career, FamilyLabel, [Step1, Step2]) :-
    career_next_step(Career, Step1),
    format(atom(Step2), 'Talk to someone studying or working in ~w and compare that reality with your current picture of the role.', [FamilyLabel]).

facts_to_labels(Facts, Labels) :-
    findall(Label,
        ( member(fact(Category, Token), Facts),
          Category \= uncertainty,
          token_to_label(Category, Token, Label)
        ),
        RawLabels),
    sort(RawLabels, Labels).

tertiary_recommendation(Families, Primary, Secondary, Tertiary) :-
    specialization_recommendations(Families, _, _, RankedAssessments),
    pick_additional_recommendation(RankedAssessments, [Primary, Secondary], Tertiary).

pick_additional_recommendation([], _, none).
pick_additional_recommendation([Candidate|Rest], Excluded, Tertiary) :-
    (   memberchk(Candidate, Excluded)
    ;   Candidate = career_assessment(_, _, Score, Coverage, _, _, _, _),
        ( Score =< 0 ; Coverage < 2 )
    ),
    !,
    pick_additional_recommendation(Rest, Excluded, Tertiary).
pick_additional_recommendation([Candidate|_], _, Candidate).

token_to_label(academic, performed_well(Subject), Label) :-
    subject_label(Subject, SubjectLabel),
    format(atom(Label), 'Performed well in ~w', [SubjectLabel]).
token_to_label(academic, enjoyed(Subject), Label) :-
    subject_label(Subject, SubjectLabel),
    format(atom(Label), 'Enjoyed ~w', [SubjectLabel]).
token_to_label(academic, found_difficult(Subject), Label) :-
    subject_label(Subject, SubjectLabel),
    format(atom(Label), 'Found ~w difficult', [SubjectLabel]).
token_to_label(academic, found_difficult(none), 'No clear weak subject reported').
token_to_label(experience, completed_project(Project), Label) :-
    project_label(Project, Label0),
    sentence_case(Label0, Label).
token_to_label(experience, joined(Activity), Label) :-
    activity_label(Activity, Label0),
    sentence_case(Label0, Label).
token_to_label(behavior, shows(Trait), Label) :-
    trait_label(Trait, Label0),
    sentence_case(Label0, Label).
token_to_label(preference, prefers(Item), Label) :-
    preference_label(Item, Label0),
    sentence_case(Label0, Label).
token_to_label(preference, prefers_environment(Environment), Label) :-
    environment_label(Environment, Label0),
    sentence_case(Label0, Label).
token_to_label(exclusion, excludes(Item), Label) :-
    exclusion_to_label(Item, Label).
token_to_label(goal, values(Goal), Label) :-
    goal_label(Goal, Label0),
    sentence_case(Label0, Label).
token_to_label(direction, leans_toward(Career), Label) :-
    career_label(Career, CareerLabel),
    format(atom(Label), 'Leans toward ~w', [CareerLabel]).

sentence_case(Text, Capitalized) :-
    atom_chars(Text, [First|Rest]),
    upcase_atom(First, Upper),
    atom_chars(Capitalized, [Upper|Rest]).

uncertainty_to_label(uncertain_about(subject_strength), 'Subject strengths are still unclear').
uncertainty_to_label(uncertain_about(subject_difficulty), 'Subject difficulties are still unclear').
uncertainty_to_label(uncertain_about(subject_enjoyment), 'Subject enjoyment is still unclear').
uncertainty_to_label(uncertain_about(enjoyment_patterns), 'Natural enjoyment patterns are still unclear').
uncertainty_to_label(uncertain_about(experience_background), 'Practical exposure is still unclear').
uncertainty_to_label(uncertain_about(behavior_patterns), 'Behavior patterns are still unclear').
uncertainty_to_label(uncertain_about(work_environment), 'Preferred work environment is still unclear').
uncertainty_to_label(uncertain_about(goals), 'Long-term goals are still unclear').
uncertainty_to_label(uncertain_about(general_direction), 'General direction is still unclear').
uncertainty_to_label(mentioned(games_interest), 'Your interest in games still needs clarification').
uncertainty_to_label(mixed_about(work_style), 'Work style is still mixed').
uncertainty_to_label(uncertain_about(QuestionId), Label) :-
    question_prompt(QuestionId, Prompt),
    format(atom(Label), 'Still unclear: ~w', [Prompt]).
uncertainty_to_label(uncertain_about(family(Family)), Label) :-
    family_label(Family, FamilyLabel),
    format(atom(Label), 'Still unclear whether ~w fits best', [FamilyLabel]).
uncertainty_to_label(uncertain_about(career(Career)), Label) :-
    career_label(Career, CareerLabel),
    format(atom(Label), 'Still unclear whether ~w fits best', [CareerLabel]).
uncertainty_to_label(Token, Label) :-
    format(atom(Label), 'Still unclear: ~w', [Token]).

exclusion_to_label(none, 'No clear exclusions reported').
exclusion_to_label(hospital_environment, 'Does not want hospital-based work').
exclusion_to_label(public_speaking_work, 'Does not want public-speaking-heavy work').
exclusion_to_label(routine_office_work, 'Does not want routine office work').
exclusion_to_label(deep_coding_work, 'Does not want deep coding-heavy work').
exclusion_to_label(engineering_work, 'Does not want engineering-heavy work').
exclusion_to_label(direct_patient_care, 'Does not want direct patient-care work').
exclusion_to_label(sales_heavy_work, 'Does not want sales-heavy work').
exclusion_to_label(law_argument_work, 'Does not want legal-argument-heavy work').
exclusion_to_label(crowded_environments, 'Dislikes crowded environments').
exclusion_to_label(noisy_environments, 'Dislikes noisy environments').
exclusion_to_label(high_interaction_environments, 'Dislikes high-interaction environments').
exclusion_to_label(high_movement_environments, 'Dislikes high-movement environments').
exclusion_to_label(Item, Label) :-
    format(atom(Label), 'Excludes ~w', [Item]).

pending_gap_question(strongest_subjects) :-
    \+ profile_fact(academic, performed_well(_)).
pending_gap_question(enjoyed_subjects) :-
    \+ profile_fact(academic, enjoyed(_)).
pending_gap_question(difficult_subjects) :-
    \+ profile_fact(academic, found_difficult(_)).
pending_gap_question(activities_and_projects) :-
    \+ profile_fact(experience, completed_project(_)),
    \+ profile_fact(experience, joined(_)).
pending_gap_question(behaviours_and_roles) :-
    \+ profile_fact(behavior, shows(_)).
pending_gap_question(work_style_preferences) :-
    \+ profile_fact(preference, prefers(_)).
pending_gap_question(preferred_environments) :-
    \+ profile_fact(preference, prefers_environment(_)).
pending_gap_question(motivations) :-
    \+ profile_fact(goal, values(_)).

next_clarification_question(games_interest_clarification) :-
    \+ question_answered(games_interest_clarification),
    profile_fact(uncertainty, mentioned(games_interest)),
    !.
next_clarification_question(crowded_environment_clarification) :-
    \+ question_answered(crowded_environment_clarification),
    profile_fact(exclusion, excludes(crowded_environments)),
    !.
next_clarification_question(biology_nonhospital_clarification) :-
    \+ question_answered(biology_nonhospital_clarification),
    biology_positive_nonhospital_profile,
    !.
next_clarification_question(strongest_subjects) :-
    \+ question_answered(strongest_subjects),
    \+ profile_fact(academic, performed_well(_)),
    !.
next_clarification_question(enjoyed_subjects) :-
    \+ question_answered(enjoyed_subjects),
    \+ profile_fact(academic, enjoyed(_)),
    !.
next_clarification_question(difficult_subjects) :-
    \+ question_answered(difficult_subjects),
    \+ profile_fact(academic, found_difficult(_)),
    !.
next_clarification_question(activities_and_projects) :-
    \+ question_answered(activities_and_projects),
    \+ profile_fact(experience, completed_project(_)),
    \+ profile_fact(experience, joined(_)),
    !.
next_clarification_question(behaviours_and_roles) :-
    \+ question_answered(behaviours_and_roles),
    \+ profile_fact(behavior, shows(_)),
    !.
next_clarification_question(work_style_preferences) :-
    \+ question_answered(work_style_preferences),
    (   \+ profile_fact(preference, prefers(_))
    ;   profile_fact(uncertainty, mixed_about(work_style))
    ;   profile_fact(uncertainty, uncertain_about(general_direction))
    ),
    !.
next_clarification_question(preferred_environments) :-
    \+ question_answered(preferred_environments),
    (   \+ profile_fact(preference, prefers_environment(_))
    ;   profile_fact(uncertainty, uncertain_about(work_environment))
    ),
    !.
next_clarification_question(motivations) :-
    \+ question_answered(motivations),
    \+ profile_fact(goal, values(_)),
    !.
next_clarification_question(QuestionId) :-
    candidate_families(Families),
    member(Family, Families),
    family_narrowing_question(Family, QuestionId),
    \+ question_answered(QuestionId),
    \+ direction_recorded_for_family(Family),
    !.

direction_recorded_for_family(Family) :-
    career(Career, Family),
    profile_fact(direction, leans_toward(Career)),
    !.

biology_positive_nonhospital_profile :-
    (   profile_fact(academic, performed_well(biology))
    ;   profile_fact(academic, enjoyed(biology))
    ),
    profile_fact(exclusion, excludes(hospital_environment)).
