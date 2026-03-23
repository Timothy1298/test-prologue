% HTTP server for the Prolog-backed career interview frontend.

:- module(server, [start/0, start/1, start_blocking/0, start_blocking/1]).

:- use_module(api_service).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/thread_httpd)).

:- http_handler(root(api/question), handle_question, []).
:- http_handler(root(api/answer), handle_answer, []).
:- http_handler(root(api/reflection), handle_reflection, []).
:- http_handler(root(api/clarify), handle_clarify, []).
:- http_handler(root(api/echo), handle_echo, []).
:- http_handler(root(api/session), handle_session, []).
:- http_handler(root(api/reset), handle_reset, []).
:- http_handler(root(api/recommend), handle_recommend, []).
:- http_handler(root(api/health), handle_health, []).

start :-
    start(4000).

start(Port) :-
    http_server(http_dispatch, [port(Port)]).

start_blocking :-
    start_blocking(4000).

start_blocking(Port) :-
    start(Port),
    thread_get_message(_).

handle_question(Request) :-
    with_api_error_handling(
        (   http_read_json_dict(Request, Dict),
            get_dict(sessionId, Dict, SessionId),
            query_next_question(SessionId, Response),
            reply_json_dict(Response)
        )
    ).

handle_answer(Request) :-
    with_api_error_handling(
        (   http_read_json_dict(Request, Dict),
            get_dict(sessionId, Dict, SessionId),
            get_dict(questionId, Dict, RawQuestionId),
            atom_from_json(RawQuestionId, QuestionId),
            get_dict(answer, Dict, Answer),
            submit_answer(SessionId, QuestionId, Answer, Response),
            reply_json_dict(Response)
        )
    ).

handle_reflection(Request) :-
    with_api_error_handling(
        (   require_session_id(Request, SessionId),
            get_reflection(SessionId, Response),
            reply_json_dict(Response)
        )
    ).

handle_clarify(Request) :-
    (   memberchk(method(get), Request)
    ->  with_api_error_handling(
            (   require_session_id(Request, SessionId),
                get_clarifications(SessionId, Response),
                reply_json_dict(Response)
            )
        )
    ;   with_api_error_handling(
            (   http_read_json_dict(Request, Dict),
                get_dict(sessionId, Dict, SessionId),
                get_dict(answers, Dict, Answers),
                clarification_items(Answers, Items),
                apply_clarification_answers(SessionId, Items, Response),
                reply_json_dict(Response)
            )
        )
    ).

handle_recommend(Request) :-
    with_api_error_handling(
        (   require_session_id(Request, SessionId),
            get_recommendations(SessionId, Response),
            reply_json_dict(Response)
        )
    ).

handle_health(Request) :-
    (   memberchk(method(get), Request)
    ->  reply_json_dict(json{ok:true})
    ;   reply_json_dict(json{ok:true})
    ).

handle_echo(Request) :-
    with_api_error_handling(
        (   http_read_json_dict(Request, Dict),
            reply_json_dict(Dict)
        )
    ).

handle_session(Request) :-
    with_api_error_handling(
        (   http_read_json_dict(Request, Dict),
            get_dict(sessionId, Dict, SessionId),
            reply_json_dict(json{sessionId:SessionId})
        )
    ).

handle_reset(Request) :-
    with_api_error_handling(
        (   http_read_json_dict(Request, Dict),
            get_dict(sessionId, Dict, SessionId),
            clear_session(SessionId, Response),
            reply_json_dict(Response)
        )
    ).

clarification_items([], []).
clarification_items([Dict|Rest], [Item|Items]) :-
    Item = json{questionId:QuestionId, optionKeys:OptionKeys},
    get_dict(questionId, Dict, RawQuestionId),
    atom_from_json(RawQuestionId, QuestionId),
    get_dict(optionKeys, Dict, RawOptionKeys),
    atom_list_from_json(RawOptionKeys, OptionKeys),
    clarification_items(Rest, Items).

atom_from_json(Value, Atom) :-
    (   string(Value)
    ->  atom_string(Atom, Value)
    ;   Atom = Value
    ).

atom_list_from_json([], []).
atom_list_from_json([Value|Rest], [Atom|Atoms]) :-
    atom_from_json(Value, Atom),
    atom_list_from_json(Rest, Atoms).

require_session_id(Request, SessionId) :-
    http_parameters(Request, [sessionId(SessionIdAtom, [optional(true), default('')])]),
    (   SessionIdAtom == ''
    ->  throw(error(missing_parameter(sessionId), _))
    ;   atom_string(SessionId, SessionIdAtom)
    ).

with_api_error_handling(Goal) :-
    catch(
        Goal,
        error(missing_parameter(Parameter), _),
        reply_json_dict(json{error:Parameter}, [status(400)]),
        Error,
        (   message_to_string(Error, Message),
            print_message(error, Error),
            reply_json_dict(json{error:Message}, [status(500)])
        )
    ).
