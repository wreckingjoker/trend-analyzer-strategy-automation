import { useState } from "react";
import Header from "./components/Header";
import ClientForm from "./components/ClientForm";
import TrendPanel from "./components/TrendPanel";
import ScriptOutput from "./components/ScriptOutput";
import HistoryLog from "./components/HistoryLog";
import LoadingSkeleton from "./components/LoadingSkeleton";
import ErrorBanner from "./components/ErrorBanner";
import EmptyState from "./components/EmptyState";
import { generateScript } from "./api/claude";
import { addToHistory, getHistory } from "./utils/storage";

const INITIAL_FORM = {
  clientName:     "",
  industry:       "Fashion",
  targetAudience: "",
  goal:           "Brand Awareness",
  tone:           [],
  product:        "",
  keyMessage:     "",
  duration:       "30 seconds",
  hookStyle:      "Bold Statement",
  cta:            "",
  inspiration:    "",
  notes:          "",
};

export default function App() {
  const [formData, setFormData]               = useState(INITIAL_FORM);
  const [output, setOutput]                   = useState(null);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState(null);
  const [selectedHookId, setSelectedHookId]   = useState("A");
  const [showHistory, setShowHistory]         = useState(false);
  const [activeParentId, setActiveParentId]   = useState(null);

  const handleSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateScript(data);
      setOutput(result);
      setSelectedHookId("A");
      addToHistory({
        formData: data,
        output: result,
        parentId: activeParentId,
        viralityScore: result.virality_score?.score ?? null,
      });
      setActiveParentId(null);
    } catch (e) {
      setError(e.message || "Failed to generate script. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (!window.confirm("This will use API credits. Continue?")) return;
    const history = getHistory();
    if (history.length > 0) setActiveParentId(history[0].id);
    handleSubmit(formData);
  };

  const handleLoadHistory = (entry) => {
    setFormData(entry.formData);
    setOutput(entry.output);
    setSelectedHookId("A");
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-brand-gray-50 font-poppins">
      <Header onHistoryClick={() => setShowHistory(true)} />

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column — Trends + Form */}
        <div>
          <TrendPanel industry={formData.industry} />
          <ClientForm
            formData={formData}
            onChange={setFormData}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </div>

        {/* Right Column — Output */}
        <div>
          {loading && <LoadingSkeleton />}
          {error && !loading && (
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          )}
          {output && !loading && (
            <ScriptOutput
              output={output}
              formData={formData}
              selectedHookId={selectedHookId}
              onHookSelect={setSelectedHookId}
              onRegenerate={handleRegenerate}
            />
          )}
          {!output && !loading && !error && <EmptyState />}
        </div>
      </main>

      {showHistory && (
        <HistoryLog
          onLoad={handleLoadHistory}
          onClose={() => setShowHistory(false)}
        />
      )}
    </div>
  );
}
