import { Brain, MessageSquare, Target } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'

export function WelcomeScreen({ onStart }) {
  return (
    <FadeIn>
      <div className="max-w-2xl mx-auto">
        {/* Badge */}
        <div className="text-center mb-8">
          <div className="step-badge justify-center mx-auto">
            Powered by Prolog Expert System
          </div>
        </div>

        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-4 leading-tight">
            Discover your<br />
            <span className="relative inline-block">
              career path<br />
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 200 20"
                preserveAspectRatio="none"
              >
                <path
                  d="M 10 10 Q 50 5, 100 10 T 190 10"
                  stroke="#4f46e5"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="5,5"
                  opacity="0.3"
                />
              </svg>
            </span>
          </h1>
          <p className="text-lg text-slate-600 max-w-lg mx-auto leading-relaxed mt-6">
            Share your experiences and interests through a natural conversation.
            Our intelligent system will guide you to the perfect career match with
            clarity and confidence.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <div className="card p-5 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-100 mb-4">
              <Brain size={24} className="text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Smart Inference</h3>
            <p className="text-sm text-slate-600">
              Prolog rule engine applies explicit expert knowledge to your responses
            </p>
          </div>

          <div className="card p-5 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-100 mb-4">
              <MessageSquare size={24} className="text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Natural Conversation</h3>
            <p className="text-sm text-slate-600">
              Tell your story without rigid questionnaires or surveys
            </p>
          </div>

          <div className="card p-5 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-100 mb-4">
              <Target size={24} className="text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Precise Matches</h3>
            <p className="text-sm text-slate-600">
              Get ranked career recommendations with detailed reasoning
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <button
            onClick={onStart}
            className="btn-primary w-full md:w-auto mx-auto block"
          >
            Begin Interview
          </button>
          <p className="text-slate-400 text-sm text-center">
            <span className="inline-block">10–15 min</span>
            <span className="mx-2">·</span>
            <span className="inline-block">No signup required</span>
            <span className="mx-2">·</span>
            <span className="inline-block">Restart anytime</span>
          </p>
        </div>
      </div>
    </FadeIn>
  )
}
