import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  PlayCircle,
  Send,
  Trophy,
} from "lucide-react";
import { getMyMockTestAttempt, submitMockTestAttempt } from "../../../api/mockTestService";
import { assignments } from "./portalData";
import { usePortalQuiz, usePortalQuizzes } from "./portalApi";
import {
  Badge,
  Card,
  EmptyState,
  LinkButton,
  PageHeader,
  PortalPage,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  StatCard,
  StatusPill,
} from "./PortalUI";

function parseScore(score) {
  const [obtained, total] = String(score || "").split("/").map((value) => Number(value.trim()));
  if (!Number.isFinite(obtained) || !Number.isFinite(total) || total === 0) return null;
  return { obtained, total };
}

function QuizRunner({ testId, onBack }) {
  const { data: test, isLoading } = usePortalQuiz(testId);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAnswers({});
    setResult(null);
  }, [testId]);

  if (isLoading) {
    return (
      <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
        <EmptyState icon={ClipboardList} title="Loading quiz" description="Fetching the latest questions for this assessment." />
      </PortalPage>
    );
  }

  if (!test) {
    return (
      <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
        <EmptyState
          icon={ClipboardList}
          title="Quiz unavailable"
          description="This assessment could not be loaded."
          action={<PrimaryButton onClick={onBack}>Back to quizzes</PrimaryButton>}
        />
      </PortalPage>
    );
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await submitMockTestAttempt(testId, answers);
      setResult(response.data);
      toast.success("Quiz submitted.");
    } catch (error) {
      if (error.response?.status === 409 || error.response?.status === 400) {
        try {
          const attempt = await getMyMockTestAttempt(testId);
          setResult(attempt.data);
          toast("You already attempted this quiz. Showing your saved result.");
        } catch {
          toast.error(error.response?.data?.message || "This quiz has already been attempted.");
        }
      } else {
        toast.error(error.response?.data?.message || "Could not submit the quiz.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <LinkButton onClick={onBack} tone="muted">
          <ArrowLeft size={14} className="mr-1" />
          Back to assessments
        </LinkButton>

        <PageHeader
          eyebrow="Assessment"
          title={test.title}
          description={test.description || `Answer all questions. Passing mark is ${test.passPercentage}%.`}
          actions={<Badge tone="navy"><Clock size={12} className="mr-1 inline" />{test.durationMinutes} minutes</Badge>}
        />

        {result && (
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">Your result</p>
                <h2 className="font-display mt-1 text-2xl font-bold fp-text">
                  {result.passed ? "Passed" : "Not passed"} · {result.percentage}%
                </h2>
                <p className="mt-1 text-xs fp-muted">{result.score}/{result.total} questions answered correctly</p>
              </div>
              <div className="w-full max-w-xs"><ProgressBar value={Number(result.percentage) || 0} /></div>
            </div>
          </Card>
        )}

        <div className="space-y-4">
          {test.questions.map((question, index) => (
            <Card key={question.id} className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-xs font-bold text-[#6D28D9]">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <Badge tone="slate">{question.type}</Badge>
                  <p className="mt-2 text-sm font-semibold fp-text">{question.text}</p>
                  {question.codeContent && (
                    <pre className="mt-3 overflow-x-auto rounded-xl fp-soft-card p-3 font-mono text-[11px] fp-text">{question.codeContent}</pre>
                  )}
                  <div className="mt-4 space-y-2">
                    {question.options.length ? question.options.map((option) => (
                      <label
                        key={option.label}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-xs transition-colors ${
                          answers[question.id] === option.label ? "border-[#8B5CF6] bg-[#8B5CF6]/10" : "fp-divider"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          checked={answers[question.id] === option.label}
                          onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.label }))}
                          className="accent-[#8B5CF6]"
                        />
                        <span className="font-bold fp-text">{option.label}.</span>
                        <span className="fp-text">{option.text}</span>
                      </label>
                    )) : (
                      <textarea
                        value={answers[question.id] || ""}
                        onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                        className="fp-input min-h-[120px] w-full p-3 font-mono text-xs"
                        placeholder="Write your answer"
                      />
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton icon={Send} onClick={handleSubmit} className={submitting ? "opacity-70" : ""}>
            {submitting ? "Submitting..." : "Submit quiz"}
          </PrimaryButton>
          <span className="text-xs fp-muted">{Object.keys(answers).length} of {test.questions.length} answered</span>
        </div>
      </div>
    </PortalPage>
  );
}

export default function QuizzesAssignmentsScreen({ mockTestId }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Quizzes");
  const { quizzes, isLoading, refetch } = usePortalQuizzes();

  const stats = useMemo(() => {
    const completed = quizzes.filter((item) => item.status === "Passed" || item.status === "Attempted");
    const scores = completed.map((item) => parseScore(item.score)).filter(Boolean);
    const average = scores.length
      ? Math.round(scores.reduce((sum, item) => sum + (item.obtained / item.total) * 100, 0) / scores.length)
      : 0;
    return {
      completed: completed.length,
      average,
      pending: quizzes.filter((item) => item.status === "Not started").length,
    };
  }, [quizzes]);

  if (mockTestId) {
    return <QuizRunner testId={mockTestId} onBack={() => navigate("/StudentDashboard/quizzes")} />;
  }

  const items = tab === "Quizzes" ? quizzes : assignments;
  const openQuiz = (item) => {
    if (item.id && String(item.id).match(/^\d+$/)) {
      navigate(`/StudentDashboard/mock-tests/${item.id}`);
      return;
    }
    toast("This demo quiz does not have a live test yet.");
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Assessments"
          title="Quizzes & Assignments"
          description="Test your understanding and submit practical work from one clean workspace."
          actions={<PrimaryButton icon={PlayCircle} onClick={() => { setTab("Quizzes"); const next = quizzes.find((item) => item.status === "Not started"); if (next) openQuiz(next); }}>Take a quiz</PrimaryButton>}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Quizzes completed" value={stats.completed} icon={ClipboardList} note="Recorded" tone="emerald" />
          <StatCard label="Average score" value={`${stats.average}%`} icon={Trophy} note="Best effort" tone="amber" />
          <StatCard label="Assignments submitted" value={assignments.filter((item) => item.status === "Submitted").length} icon={FileText} note="On time" tone="navy" />
          <StatCard label="Pending work" value={stats.pending} icon={Clock} note="Due soon" tone="rose" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["Quizzes", "Assignments"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`fp-chip px-4 py-2 text-xs ${tab === item ? "fp-chip-active" : ""}`}
              >
                {item}
              </button>
            ))}
          </div>
          <SecondaryButton onClick={refetch}>Refresh</SecondaryButton>
        </div>

        {items.length === 0 ? (
          <EmptyState icon={ClipboardList} title={isLoading ? "Loading assessments" : `No ${tab.toLowerCase()} yet`} description={isLoading ? "Fetching quizzes from your enrolled courses." : "New assessments will appear here when published."} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => (
              <Card key={item.id} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                      {tab === "Quizzes" ? <ClipboardList size={20} /> : <FileText size={20} />}
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider fp-muted">{item.course}</p>
                      <h3 className="font-display mt-0.5 text-sm font-bold fp-text">{item.title}</h3>
                    </div>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  {tab === "Quizzes" ? (
                    <>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Questions</p><p className="mt-1 font-bold fp-text">{item.questions}</p></div>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Score</p><p className="mt-1 font-bold fp-text">{item.score}</p></div>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Date</p><p className="mt-1 font-bold fp-text">{item.date}</p></div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Status</p><p className="mt-1 font-bold fp-text">{item.submitted}</p></div>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Grade</p><p className="mt-1 font-bold fp-text">{item.grade}</p></div>
                      <div className="rounded-xl fp-soft-card p-3"><p className="fp-muted">Type</p><p className="mt-1 font-bold fp-text">Practical</p></div>
                    </>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t fp-divider pt-4">
                  {tab === "Quizzes" ? (
                    <PrimaryButton icon={item.status === "Not started" ? PlayCircle : ArrowRight} onClick={() => openQuiz(item)}>
                      {item.status === "Not started" ? "Start now" : "Open quiz"}
                    </PrimaryButton>
                  ) : (
                    <>
                      {item.status !== "Submitted" && <PrimaryButton icon={Send}>Submit work</PrimaryButton>}
                      <SecondaryButton icon={CheckCircle2}>View details</SecondaryButton>
                    </>
                  )}
                  <SecondaryButton icon={BookOpen}>Instructions</SecondaryButton>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PortalPage>
  );
}
