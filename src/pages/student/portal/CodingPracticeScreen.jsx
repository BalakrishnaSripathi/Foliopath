import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Filter,
  Play,
  Search,
  Send,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  LANGUAGE_LABELS,
  runProgrammingQuestion,
  submitProgrammingQuestion,
} from "../../../api/programmingQuestionService";
import { starterCode as pythonStarter } from "./portalData";
import { usePortalCoding, usePortalQuestion } from "./portalApi";
import {
  Badge,
  Card,
  EmptyState,
  FilterGroup,
  LinkButton,
  PageHeader,
  PortalPage,
  PrimaryButton,
  SearchField,
  SecondaryButton,
  SectionHeading,
  StatCard,
} from "./PortalUI";

const difficultyTone = {
  Easy: "emerald",
  Medium: "amber",
  Hard: "rose",
};

const starterCodes = {
  PYTHON: pythonStarter,
  JAVA: `public class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n`,
  JAVASCRIPT: `function solve(input) {\n    // Write your solution here\n}\n`,
};

function statusTone(status) {
  if (status === "Solved") return "emerald";
  if (status === "Attempted") return "amber";
  return "slate";
}

function formatResult(data) {
  if (!data) return "";
  if (typeof data === "string") return data;
  const lines = [];
  if (data.status || data.verdict) lines.push(`Status: ${data.status || data.verdict}`);
  if (data.message) lines.push(`Message: ${data.message}`);
  if (data.stdout) lines.push(`Output:\n${data.stdout}`);
  if (data.stderr) lines.push(`Errors:\n${data.stderr}`);
  if (Array.isArray(data.testResults)) {
    data.testResults.forEach((test, index) => {
      lines.push(`Test ${index + 1}: ${test.status || (test.passed ? "PASSED" : "FAILED")}`);
      if (test.actualOutput !== undefined) lines.push(`Actual: ${test.actualOutput}`);
      if (test.expectedOutput !== undefined) lines.push(`Expected: ${test.expectedOutput}`);
    });
  }
  return lines.length ? lines.join("\n") : JSON.stringify(data, null, 2);
}

function QuestionList({ questions, counts, loading, onOpen }) {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [status, setStatus] = useState("All");
  const visible = questions.filter((question) => {
    const matchSearch = `${question.title} ${question.code}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchDifficulty = difficulty === "All" || question.difficulty === difficulty;
    const matchStatus = status === "All" || question.status === status;
    return matchSearch && matchDifficulty && matchStatus;
  });
  const suggested = questions.find((question) => question.status !== "Solved") || questions[0];

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Practice workspace"
          title="Programming Questions"
          description="Build problem-solving confidence with focused coding practice and instant feedback."
          actions={suggested && <PrimaryButton onClick={() => onOpen(suggested.id)}>Start practice</PrimaryButton>}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total questions" value={questions.length} icon={Code2} note="Available" tone="navy" />
          <StatCard label="Solved" value={counts.solved} icon={CheckCircle2} note="Completed" tone="emerald" />
          <StatCard label="Attempted" value={counts.attempted} icon={Clock} note="In review" tone="amber" />
          <StatCard label="Points earned" value={questions.filter((item) => item.status === "Solved").reduce((sum, item) => sum + (Number(item.points) || 0), 0)} icon={Trophy} note="Practice" tone="violet" />
        </div>

        <Card className="p-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_auto_auto] lg:items-center">
            <SearchField value={search} onChange={setSearch} placeholder="Search by title or question code" />
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider fp-muted"><Filter size={12} /> Difficulty</p>
              <FilterGroup options={["All", "Easy", "Medium", "Hard"]} value={difficulty} onChange={setDifficulty} />
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider fp-muted"><Filter size={12} /> Status</p>
              <FilterGroup options={["All", "Solved", "Attempted", "Not attempted"]} value={status} onChange={setStatus} />
            </div>
          </div>
        </Card>

        {visible.length === 0 ? (
          <EmptyState
            icon={Search}
            title={loading ? "Loading questions" : "No questions match your filters"}
            description={loading ? "Fetching the latest practice problems." : "Clear the filters to see more practice problems."}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((question) => (
              <button
                key={question.id}
                type="button"
                onClick={() => onOpen(question.id)}
                className="group rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg fp-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[11px] fp-muted">{question.code}</span>
                  <Badge tone={difficultyTone[question.difficulty]}>{question.difficulty}</Badge>
                </div>
                <h3 className="font-display mt-3 text-sm font-bold fp-text group-hover:text-[#6D28D9]">{question.title}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="navy">{question.language}</Badge>
                  <Badge tone={statusTone(question.status)}>{question.status}</Badge>
                </div>
                <div className="mt-4 flex items-center justify-between border-t fp-divider pt-3 text-[11px] fp-muted">
                  <span className="inline-flex items-center gap-1.5">
                    {question.status === "Solved" ? <CheckCircle2 size={13} className="text-[#6D28D9]" /> : <Circle size={13} />}
                    {question.points} points
                  </span>
                  <span>{question.acceptance} acceptance</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </PortalPage>
  );
}

export default function CodingPracticeScreen({ questionId }) {
  const navigate = useNavigate();
  const coding = usePortalCoding();
  const detail = usePortalQuestion(questionId);
  const question = detail.data || coding.questions.find((item) => String(item.id) === String(questionId));
  const languages = question?.allowedLanguages?.length ? question.allowedLanguages : ["PYTHON", "JAVA", "JAVASCRIPT"];
  const [code, setCode] = useState(starterCodes.PYTHON);
  const [language, setLanguage] = useState(languages[0]);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const nextLanguage = question?.allowedLanguages?.[0] || "PYTHON";
    setLanguage(nextLanguage);
    setCode(starterCodes[nextLanguage] || starterCodes.PYTHON);
    setInput(question?.sampleInput || "");
    setOutput("");
  }, [question?.id, question?.allowedLanguages, question?.sampleInput]);

  if (coding.locked) {
    return (
      <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <EmptyState
            icon={Code2}
            title="Practice access is locked"
            description={coding.message || "Enroll in a course or interview kit to unlock the programming question bank."}
            action={<PrimaryButton onClick={() => navigate("/courses")}>Browse courses</PrimaryButton>}
          />
        </div>
      </PortalPage>
    );
  }

  if (!questionId || (!question && !detail.isLoading)) {
    return (
      <QuestionList
        questions={coding.questions}
        counts={coding.counts}
        loading={coding.isLoading}
        onOpen={(id) => navigate(`/StudentDashboard/programming-questions/${id}`)}
      />
    );
  }

  if (!question) {
    return (
      <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
        <EmptyState icon={Code2} title="Loading question" description="Fetching the latest problem statement." />
      </PortalPage>
    );
  }

  const execute = async (mode) => {
    setBusy(true);
    setOutput("Executing...");
    try {
      const response = mode === "run"
        ? await runProgrammingQuestion(question.id, language, code, input)
        : await submitProgrammingQuestion(question.id, language, code);
      setOutput(formatResult(response.data));
      if (mode === "submit") {
        toast.success("Solution submitted.");
        coding.refetch();
      }
    } catch (error) {
      setOutput(error.response?.data?.message || error.message || "The request could not be completed.");
      toast.error("Execution failed. Check the output for details.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LinkButton onClick={() => navigate("/StudentDashboard/programming-questions")} tone="muted">
            <ArrowLeft size={14} className="mr-1" />
            All questions
          </LinkButton>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={difficultyTone[question.difficulty]}>{question.difficulty}</Badge>
            <Badge tone="navy">{question.code}</Badge>
            <Badge tone={statusTone(question.status)}>{question.status}</Badge>
          </div>
        </div>

        <PageHeader
          title={question.title}
          description="Solve the problem, run sample tests, and submit your final solution."
        />

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <SectionHeading title="Problem statement" description={`${question.points} points · ${question.acceptance} acceptance`} />
              <p className="whitespace-pre-wrap text-sm leading-relaxed fp-muted">{question.problemStatement}</p>
              <h3 className="mt-5 text-xs font-bold fp-text">Example</h3>
              <div className="mt-2 space-y-2 rounded-xl fp-soft-card p-4 font-mono text-xs fp-text">
                <p><span className="fp-muted">Input:</span> {question.sampleInput || "—"}</p>
                <p><span className="fp-muted">Output:</span> {question.sampleOutput || "—"}</p>
              </div>
              <h3 className="mt-5 text-xs font-bold fp-text">Constraints</h3>
              <p className="mt-2 whitespace-pre-wrap text-xs fp-muted">{question.constraints || question.inputFormat || "No constraints supplied."}</p>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Sample test cases" />
              <div className="space-y-2">
                {(question.testCases.length ? question.testCases : [
                  { input: question.sampleInput, expectedOutput: question.sampleOutput },
                ]).map((test, index) => (
                  <div key={index} className="grid grid-cols-2 gap-3 rounded-xl fp-soft-card p-3 font-mono text-[11px]">
                    <span><span className="fp-muted">Input: </span>{test.input || "—"}</span>
                    <span><span className="fp-muted">Expected: </span>{test.expectedOutput || "—"}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b fp-divider px-4 py-3">
              <div className="flex items-center gap-2">
                <Code2 size={16} className="text-[#6D28D9]" />
                <span className="text-xs font-bold fp-text">Code editor</span>
              </div>
              <select
                value={language}
                onChange={(event) => {
                  setLanguage(event.target.value);
                  setCode(starterCodes[event.target.value] || starterCodes.PYTHON);
                }}
                className="fp-input px-3 py-1.5 text-xs"
                aria-label="Select language"
              >
                {languages.map((item) => (
                  <option key={item} value={item}>{LANGUAGE_LABELS[item] || item}</option>
                ))}
              </select>
            </div>
            <div className="p-3">
              <textarea
                value={code}
                onChange={(event) => setCode(event.target.value)}
                spellCheck={false}
                className="fp-input min-h-[280px] w-full resize-y p-4 font-mono text-xs leading-6"
                aria-label="Solution editor"
              />
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                spellCheck={false}
                placeholder="Custom test input"
                className="fp-input mt-3 min-h-[70px] w-full resize-y p-3 font-mono text-xs"
                aria-label="Test input"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t fp-divider px-4 py-3">
              <SecondaryButton icon={Play} onClick={() => execute("run")} className={busy ? "opacity-70" : ""}>Run code</SecondaryButton>
              <PrimaryButton icon={Send} onClick={() => execute("submit")} className={busy ? "opacity-70" : ""}>Submit solution</PrimaryButton>
              <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] fp-muted">
                <Sparkles size={13} className="text-[#6D28D9]" /> Backend judged
              </span>
            </div>
            <div className="border-t fp-divider p-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider fp-muted">Output</p>
              <pre className={`min-h-[92px] overflow-x-auto whitespace-pre-wrap rounded-xl p-4 font-mono text-xs ${output && !output.startsWith("Execution") && !output.includes("failed") ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "fp-soft-card fp-muted"}`}>
                {output || "Run your code to see sample test results."}
              </pre>
            </div>
          </Card>
        </div>
      </div>
    </PortalPage>
  );
}
