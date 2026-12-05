import { useCallback, useEffect, useState } from "react";
import {
  Activity, Cpu, HardDrive, MemoryStick, Server,
  ShieldCheck, Boxes, Container, Bot, Settings,
  RefreshCw, CircleCheck, AlertTriangle, Clock,
  Terminal, Network, Sparkles, Send
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import "./App.css";

const navigation = [
  { name: "Overview", icon: Activity, group: "WORKSPACE" },
  { name: "Infrastructure", icon: Server, group: "WORKSPACE" },
  { name: "Kubernetes", icon: Boxes, group: "WORKSPACE" },
  { name: "Docker", icon: Container, group: "WORKSPACE" },
  { name: "Security", icon: ShieldCheck, group: "WORKSPACE" },
  { name: "AI Assistant", icon: Bot, group: "INTELLIGENCE" },
  { name: "Settings", icon: Settings, group: "SETTINGS" },
];

const pageDescriptions = {
  Overview: "Monitor your infrastructure from one place.",
  Infrastructure: "Monitor CPU, memory, disk and system information.",
  Kubernetes: "Inspect Kubernetes clusters, nodes and workloads.",
  Docker: "Monitor containers and Docker engine activity.",
  Security: "Scan container images and identify vulnerabilities.",
  "AI Assistant": "Your local AI assistant for DevOps troubleshooting.",
  Settings: "Configure your OpsPilot Local environment.",
};

function MetricCard({ title, value, detail, icon: Icon, color }) {
  const safeValue = Number(value) || 0;

  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <div className={`metric-icon ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="metric-value">{safeValue.toFixed(1)}%</div>
      <div className="progress-track">
        <div
          className={`progress-fill ${color}`}
          style={{ width: `${Math.min(Math.max(safeValue, 0), 100)}%` }}
        />
      </div>
      <div className="metric-detail">{detail}</div>
    </div>
  );
}

function ComingSoon({ icon: Icon, title, description, requirements }) {
  return (
    <section className="panel feature-panel">
      <div className="feature-icon"><Icon size={30} /></div>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="integration-status">
        <span className="status-dot pending-dot" />
        Integration not configured yet
      </div>
      <h3>Planned functionality</h3>
      <ul>
        {requirements.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}

function AIChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm OpsPilot AI. I can help you troubleshoot Kubernetes, Docker, Linux, CI/CD and infrastructure issues. What would you like to investigate?"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkAI() {
      try {
        const response = await fetch("http://localhost:8000/api/ai/status");
        const data = await response.json();
        setStatus(
          data.model_available &&
          ["connected", "configured"].includes(data.status)
            ? "connected"
            : "disconnected"
        );
      } catch {
        setStatus("disconnected");
      }
    }

    checkAI();
  }, []);

  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    setMessages(previous => [
      ...previous,
      { role: "user", content: question }
    ]);

    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "AI request failed.");
      }

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
          model: data.model
        }
      ]);
    } catch (err) {
      setError(err.message || "Could not connect to OpsPilot AI.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <section className="ai-chat">
      <div className="ai-chat-header">
        <div>
          <h2>OpsPilot AI Assistant</h2>
          <p>Powered by NVIDIA Nemotron 3.5 Bolt E4B</p>
        </div>

        <span className={`ai-status ${status}`}>
          <span className="status-dot" />
          {status === "connected" ? "AI Connected" :
            status === "checking" ? "Checking..." : "AI Offline"}
        </span>
      </div>

      <div className="ai-chat-toolbar">
        <span>DevOps troubleshooting assistant</span>
        <button
          className="clear-chat"
          onClick={() => {
            setMessages([{
              role: "assistant",
              content: "Conversation cleared. What would you like to investigate?"
            }]);
            setError("");
          }}
          disabled={loading}
        >
          Clear conversation
        </button>
      </div>

      <div className="chat-messages" aria-live="polite">
        {messages.map((message, index) => (
          <div className={`chat-message ${message.role}`} key={index}>
            <div className="chat-avatar">
              {message.role === "assistant" ? <Bot size={19} /> : "You"}
            </div>

            <div className="chat-bubble">
              <span className="chat-role">
                {message.role === "assistant" ? "OpsPilot AI" : "You"}
              </span>
              <div className="markdown-content">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
              {message.model && (
                <span className="chat-model">{message.model}</span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <div className="chat-avatar"><Bot size={19} /></div>
            <div className="chat-bubble">
              <span className="chat-role">OpsPilot AI</span>
              <p className="typing-indicator">Thinking... generating response</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <div className="chat-input-area">
        <textarea
          value={input}
          onChange={event => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about Kubernetes, Docker, Linux or DevOps..."
          rows={2}
          disabled={loading}
        />
        <button
          className="send-button"
          onClick={sendMessage}
          disabled={!input.trim() || loading}
          aria-label="Send message"
        >
          <Send size={16} />
          <span>{loading ? "Thinking..." : "Send"}</span>
        </button>
      </div>

      <p className="chat-disclaimer">
        NVIDIA NIM · AI suggestions are not executed automatically.
      </p>
    </section>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [system, setSystem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/system");
      if (!response.ok) {
        throw new Error(`Backend returned HTTP ${response.status}`);
      }

      const data = await response.json();
      setSystem(data);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      setError("Cannot connect to OpsPilot backend. Check that FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const isSystemPage = activePage === "Overview" || activePage === "Infrastructure";

  function renderPage() {
    if (isSystemPage) {
      return (
        <>
          {activePage === "Overview" && (
            <section className="welcome-panel">
              <div>
                <span className="eyebrow">OPSPILOT LOCAL</span>
                <h2>Your infrastructure, under control.</h2>
                <p>Monitor, investigate and automate your DevOps operations.</p>
              </div>
              <button
                type="button"
                className="welcome-icon"
                onClick={() => setActivePage("AI Assistant")}
                aria-label="Open AI Assistant"
                title="Open AI Assistant"
              >
                <Bot size={48} />
              </button>
            </section>
          )}

          <div className="section-heading">
            <div>
              <h2>System health</h2>
              <p>Live metrics from your machine · Refreshes every 5 seconds</p>
            </div>
            {system && (
              <span className="live-indicator">
                <span className="status-dot" /> LIVE
              </span>
            )}
          </div>

          {error && (
            <div className="error-banner">
              <AlertTriangle size={18} /> {error}
            </div>
          )}

          {loading && !system ? (
            <div className="loading">Loading system metrics...</div>
          ) : system ? (
            <>
              <section className="metrics-grid">
                <MetricCard title="CPU Usage" value={system.cpu_percent}
                  detail="Processor utilization" icon={Cpu} color="blue" />
                <MetricCard title="Memory Usage" value={system.memory_percent}
                  detail={`${system.memory_used_gb} / ${system.memory_total_gb} GB used`}
                  icon={MemoryStick} color="purple" />
                <MetricCard title="Disk Usage" value={system.disk_percent}
                  detail={`${system.disk_used_gb} / ${system.disk_total_gb} GB used`}
                  icon={HardDrive} color="orange" />
              </section>

              <section className="details-grid">
                <div className="panel">
                  <div className="panel-heading">
                    <h3>System information</h3><Server size={19} />
                  </div>
                  <div className="info-row">
                    <span>Hostname</span><strong>{system.hostname}</strong>
                  </div>
                  <div className="info-row">
                    <span>Operating environment</span><strong>Linux</strong>
                  </div>
                  <div className="info-row">
                    <span>Backend status</span>
                    <strong className="healthy"><CircleCheck size={15} /> Connected</strong>
                  </div>
                  <div className="info-row">
                    <span>Last updated</span>
                    <strong>{lastUpdated?.toLocaleTimeString() || "—"}</strong>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <h3>Platform modules</h3><Activity size={19} />
                  </div>
                  {[
                    ["Linux monitoring", "Available", true],
                    ["Kubernetes", "Integration pending", false],
                    ["Docker monitoring", "Integration pending", false],
                    ["AI troubleshooting", "Integration pending", false],
                    ["Security scanning", "Integration pending", false],
                  ].map(([name, status, ready]) => (
                    <div className="module-row" key={name}>
                      <span>{name}</span>
                      <span className={ready ? "healthy" : "muted"}>{status}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : null}
        </>
      );
    }

    if (activePage === "Kubernetes") {
      return <ComingSoon icon={Boxes} title="Kubernetes monitoring"
        description="Connect to a Kubernetes cluster to inspect its health and workloads."
        requirements={[
          "Connect to a cluster using kubeconfig",
          "View nodes and namespaces",
          "Inspect pods and deployment status",
          "Investigate CrashLoopBackOff and ImagePullBackOff",
          "View Kubernetes events and logs",
        ]} />;
    }

    if (activePage === "Docker") {
      return <ComingSoon icon={Container} title="Docker monitoring"
        description="Monitor your local Docker engine and container workloads."
        requirements={[
          "Check Docker engine availability",
          "List running and stopped containers",
          "Inspect container logs",
          "Monitor container CPU and memory",
          "Start, stop and restart containers with approval",
        ]} />;
    }

    if (activePage === "Security") {
      return <ComingSoon icon={ShieldCheck} title="Security scanning"
        description="Use Trivy to scan container images and identify vulnerabilities."
        requirements={[
          "Check Trivy installation",
          "Scan container images",
          "Display CRITICAL, HIGH, MEDIUM and LOW findings",
          "Identify vulnerabilities with available fixes",
          "Export scan reports",
        ]} />;
    }

    if (activePage === "AI Assistant") {
      return <AIChat />;
    }

    return (
      <section className="panel settings-panel">
        <div className="panel-heading"><h3>Application settings</h3><Settings size={20} /></div>
        <div className="info-row"><span>Application</span><strong>OpsPilot Local</strong></div>
        <div className="info-row"><span>Backend API</span><strong>http://localhost:8000</strong></div>
        <div className="info-row"><span>Frontend</span><strong>http://localhost:5173</strong></div>
        <div className="info-row"><span>Metrics refresh interval</span><strong>5 seconds</strong></div>
        <div className="info-row"><span>Storage</span><strong>SQLite (planned)</strong></div>
        <div className="info-row"><span>AI provider</span><strong>Local Ollama (planned)</strong></div>
      </section>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Activity size={23} /></div>
          <div><h2>OpsPilot</h2><span>LOCAL DEVOPS PLATFORM</span></div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        {navigation.filter(item => item.group === "WORKSPACE").map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
              aria-current={activePage === item.name ? "page" : undefined}
            >
              <Icon /> {item.name}
            </button>
          );
        })}

        <div className="nav-label">INTELLIGENCE</div>
        {navigation.filter(item => item.group === "INTELLIGENCE").map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
              aria-current={activePage === item.name ? "page" : undefined}
            >
              <Icon /> {item.name}
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => setActivePage("Settings")}
          >
            <Settings /> Settings
          </button>
          <div className="local-status">
            <span className="status-dot" /> Local environment
            <span className="local-tag">ACTIVE</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / {activePage}</div>
            <h1>{activePage === "Overview" ? "Infrastructure Overview" : activePage}</h1>
            <p>{pageDescriptions[activePage]}</p>
          </div>
          {isSystemPage && (
            <button className="refresh-button" onClick={fetchMetrics} disabled={loading}>
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          )}
        </header>

        {renderPage()}

        <footer>OpsPilot Local · Built for developers and DevOps engineers</footer>
      </main>
    </div>
  );
}
