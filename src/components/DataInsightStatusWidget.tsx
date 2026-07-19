import { useRef, useState, useEffect } from "react";
import {
  Card,
  Steps,
  Badge,
  Table,
  Tag,
  Button,
  Timeline,
  Tooltip,
  Empty,
  Input,
  Popover,
} from "antd";
import {
  Database,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  UserPlus,
  Check,
  Clock,
  Layers,
  AlertOctagon,
  RefreshCw,
  Play,
} from "lucide-react";

const AntdCard = Card as any;

interface DataInsightStatusWidgetProps {
  insight: any;
  onApproveItem: (eventId: string, itemId: string) => void;
  onAssignItem: (eventId: string, itemId: string, assignee: string) => void;
  onRefreshWorkflow?: () => void;
}

export default function DataInsightStatusWidget({
  insight,
  onApproveItem,
  onAssignItem,
  onRefreshWorkflow,
}: DataInsightStatusWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [assigneeInputs, setAssigneeInputs] = useState<Record<string, string>>(
    {},
  );

  // ResizeObserver to dynamically track widget container width
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const isWide = containerWidth > 700;

  // Compute stats
  const totalAnomalies = insight.historyEvents.reduce(
    (acc, event) => acc + event.detectedItems.length,
    0,
  );

  const highSeverityCount = insight.historyEvents.reduce(
    (acc, event) =>
      acc + event.detectedItems.filter((i) => i.severity === "high").length,
    0,
  );

  const approvedCount = insight.historyEvents.reduce(
    (acc, event) =>
      acc + event.detectedItems.filter((i) => i.status === "approved").length,
    0,
  );

  const pendingCount = totalAnomalies - approvedCount;

  // Determine Steps current status
  const getStepsCurrent = () => {
    switch (insight.globalStatus) {
      case "processing":
        return 2; // Step 3: Active Monitoring (0-indexed is 2)
      case "done":
        return 3; // Step 4: Finished
      case "failed":
        return 3; // Step 4: Finished (with error)
      default:
        return 0;
    }
  };

  const getStepStatus = (stepIndex: number) => {
    if (insight.globalStatus === "failed" && stepIndex === 3) {
      return "error";
    }
    if (insight.globalStatus === "processing" && stepIndex === 2) {
      return "process";
    }
    return undefined;
  };

  const handleAssignSubmit = (eventId: string, itemId: string) => {
    const name = assigneeInputs[`${eventId}-${itemId}`]?.trim();
    if (name) {
      onAssignItem(eventId, itemId, name);
      setAssigneeInputs((prev) => ({ ...prev, [`${eventId}-${itemId}`]: "" }));
    }
  };

  // Build timeline items list before returning TSX to make code compilation clean
  const timelineItems = insight.historyEvents.map((event) => {
    const criticalCount = event.detectedItems.filter(
      (i) => i.severity === "high",
    ).length;

    return {
      color: criticalCount > 0 ? "#ef4444" : "#f59e0b",
      dot: (
        <div
          className={`p-1 rounded-full ${criticalCount > 0 ? "bg-rose-100 text-rose-600 ring-2 ring-rose-50" : "bg-amber-100 text-amber-600 ring-2 ring-amber-50"}`}
        >
          {criticalCount > 0 ? (
            <AlertOctagon className="w-3 h-3" />
          ) : (
            <Clock className="w-3 h-3" />
          )}
        </div>
      ),
      children: (
        <div className="mb-6 bg-slate-50/50 hover:bg-slate-50/80 border border-slate-100 hover:border-slate-200 transition-all duration-200 p-4 rounded-xl shadow-sm">
          {/* Batch Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-800 tracking-tight block">
                {event.sourceName}
              </span>
              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>Detected at {event.timestamp}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Tag
                color={criticalCount > 0 ? "red" : "orange"}
                className="m-0 text-[10px] font-bold px-1.5 py-0"
              >
                {event.detectedItems.length} items found
              </Tag>
            </div>
          </div>

          {/* Mini Compact Antd Table for this specific Batch */}
          <Table
            id={`batch-table-${event.eventId}`}
            dataSource={event.detectedItems}
            rowKey="id"
            size="small"
            pagination={false}
            className="border border-slate-100 rounded-lg overflow-hidden"
            style={{ background: "white" }}
            columns={[
              {
                title: "Name",
                dataIndex: "name",
                key: "name",
                className: "text-xs py-1.5 px-3.5 font-medium text-slate-700",
                render: (name: string, record) => (
                  <div className="space-y-0.5 max-w-[150px] truncate">
                    <Tooltip title={name}>
                      <span className="text-xs font-semibold text-slate-700 block truncate">
                        {name}
                      </span>
                    </Tooltip>
                    {record.assignedTo && (
                      <span className="text-[10px] text-indigo-500 bg-indigo-50 px-1 py-0.2 rounded font-medium inline-block">
                        Assigned to {record.assignedTo}
                      </span>
                    )}
                  </div>
                ),
              },
              {
                title: "Severity",
                dataIndex: "severity",
                key: "severity",
                className: "text-xs py-1.5 px-2 text-center w-[75px]",
                render: (severity: "high" | "medium" | "low") => {
                  let color = "blue";
                  if (severity === "high") color = "volcano";
                  if (severity === "medium") color = "warning";
                  return (
                    <Tag
                      color={color}
                      className="m-0 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0"
                    >
                      {severity}
                    </Tag>
                  );
                },
              },
              {
                title: "Status & Action",
                key: "action",
                className: "text-xs py-1.5 px-2 text-right w-[140px]",
                render: (_, item) => {
                  if (item.status === "approved") {
                    return (
                      <span className="text-emerald-600 font-bold text-xs flex items-center justify-end gap-1 px-1">
                        <Check className="w-3.5 h-3.5" /> Approved
                      </span>
                    );
                  }

                  const popoverContent = (
                    <div className="p-1 space-y-2 w-48">
                      <p className="text-xs font-bold text-slate-600">
                        Assign item to analyst
                      </p>
                      <div className="flex gap-1.5">
                        <Input
                          size="small"
                          placeholder="Analyst name"
                          value={
                            assigneeInputs[`${event.eventId}-${item.id}`] || ""
                          }
                          onChange={(e) =>
                            setAssigneeInputs((prev) => ({
                              ...prev,
                              [`${event.eventId}-${item.id}`]: e.target.value,
                            }))
                          }
                          onPressEnter={() =>
                            handleAssignSubmit(event.eventId, item.id)
                          }
                        />
                        <Button
                          size="small"
                          type="primary"
                          onClick={() =>
                            handleAssignSubmit(event.eventId, item.id)
                          }
                        >
                          Go
                        </Button>
                      </div>
                    </div>
                  );

                  return (
                    <div className="flex items-center justify-end gap-1">
                      <Popover
                        content={popoverContent}
                        title={null}
                        trigger="click"
                        placement="left"
                      >
                        <Tooltip title="Assign to Analyst">
                          <Button
                            size="small"
                            className="px-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border-none shadow-none flex items-center"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                          </Button>
                        </Tooltip>
                      </Popover>

                      <Button
                        size="small"
                        type="primary"
                        ghost
                        className="h-6 text-[11px] font-semibold border-emerald-500 text-emerald-600 hover:bg-emerald-500 hover:text-white"
                        onClick={() => onApproveItem(event.eventId, item.id)}
                      >
                        Approve
                      </Button>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      ),
    };
  });

  return (
    <div ref={containerRef} className="w-full transition-all duration-300">
      <AntdCard
        id="data-insight-card"
        className="shadow-md border border-slate-200 overflow-hidden bg-white rounded-2xl"
        styles={{
          header: { borderBottom: "1px solid #f1f5f9", padding: "16px 24px" },
          body: { padding: "24px" },
        }}
        title={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                    Data Pipeline Tracker
                  </span>
                  <Badge
                    status={
                      insight.globalStatus === "processing"
                        ? "processing"
                        : insight.globalStatus === "done"
                          ? "success"
                          : "error"
                    }
                  />
                </div>
                <h2 className="text-xl font-bold text-slate-800 tracking-tight leading-tight">
                  {insight.title || "Continuous Ingestion Aggregator"}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onRefreshWorkflow && (
                <Button
                  id="refresh-pipeline-btn"
                  size="small"
                  type="text"
                  onClick={onRefreshWorkflow}
                  icon={
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500 hover:rotate-180 transition-transform duration-500" />
                  }
                >
                  <span className="text-xs text-slate-500 font-medium">
                    Sync State
                  </span>
                </Button>
              )}
              <Tag
                className="px-2.5 py-0.5 rounded-full font-semibold uppercase text-xs tracking-wider border-none"
                color={
                  insight.globalStatus === "processing"
                    ? "processing"
                    : insight.globalStatus === "done"
                      ? "success"
                      : "error"
                }
              >
                {insight.globalStatus}
              </Tag>
            </div>
          </div>
        }
      >
        {/* Dynamic Resizable Layout Container */}
        <div className={`flex ${isWide ? "flex-row" : "flex-col"} gap-8`}>
          {/* Left Column: Persistent Ingestion Workflow Timeline */}
          <div
            className={`${isWide ? "w-[42%]" : "w-full"} flex flex-col justify-between border-slate-100 ${isWide ? "border-r pr-6" : "pb-6 border-b"}`}
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-bold text-slate-700 tracking-tight uppercase flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-500" />
                  Ingestion Workflow Status
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  ID: {insight.id}
                </span>
              </div>

              {/* Antd Workflow Steps */}
              <Steps
                direction="vertical"
                current={getStepsCurrent()}
                size="small"
                status={insight.globalStatus === "failed" ? "error" : undefined}
                items={[
                  {
                    icon: (
                      <div className="w-7 h-7 flex items-center justify-center rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 shadow-sm">
                        <Play className="w-3.5 h-3.5" />
                      </div>
                    ),
                    title: (
                      <span className="font-bold text-sm text-slate-800">
                        Pipeline Initialized
                      </span>
                    ),
                    status: "finish",
                    description: (
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p>
                          Triggered by:{" "}
                          <span className="font-semibold text-slate-700">
                            {insight.startedBy}
                          </span>
                        </p>
                        <p className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {insight.initializedAt}
                        </p>
                      </div>
                    ),
                  },
                  {
                    icon: (
                      <div className="w-7 h-7 flex items-center justify-center rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 shadow-sm">
                        <Database className="w-3.5 h-3.5" />
                      </div>
                    ),
                    title: (
                      <span className="font-bold text-sm text-slate-800">
                        First Ingestion scan
                      </span>
                    ),
                    status: "finish",
                    description: (
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p>Initial packet received</p>
                        <p className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {insight.firstDataAt}
                        </p>
                      </div>
                    ),
                  },
                  {
                    icon: (
                      <div
                        className={`w-7 h-7 flex items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
                          insight.globalStatus === "processing"
                            ? "bg-blue-600 border border-blue-700 text-white animate-pulse"
                            : "bg-indigo-50 border border-indigo-200 text-indigo-600"
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5" />
                      </div>
                    ),
                    title: (
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-800">
                          Active Monitoring & Streaming
                        </span>
                        {insight.globalStatus === "processing" && (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                          </span>
                        )}
                      </div>
                    ),
                    status: getStepStatus(2),
                    description: (
                      <div className="text-xs text-slate-500 mt-1 space-y-2">
                        {insight.globalStatus === "processing" ? (
                          <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100 w-fit font-medium">
                            <Activity className="w-3 h-3 animate-pulse" />
                            <span>Analyzing incoming telemetry streams...</span>
                          </div>
                        ) : (
                          <p className="text-slate-500">
                            Completed scanning pipeline
                          </p>
                        )}

                        {/* Sub-indicator metric box integrated below Step 3 */}
                        <div className="mt-2 bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-2.5 shadow-sm">
                          <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-1.5">
                            <span className="font-medium">
                              Continuous Telemetry
                            </span>
                            <span className="text-slate-400">
                              Stats Scanned
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                Batches Scanned
                              </div>
                              <div className="text-lg font-extrabold text-indigo-600 font-mono mt-0.5">
                                {insight.totalBatchesProcessed}
                              </div>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                Alert Triggered
                              </div>
                              <div className="text-lg font-extrabold text-amber-600 font-mono mt-0.5">
                                {insight.historyEvents.length}{" "}
                                <span className="text-xs text-slate-400 font-normal">
                                  events
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block animate-pulse"></span>
                              <span className="text-xs text-slate-600 font-bold">
                                {totalAnomalies} Important Items
                              </span>
                            </div>
                            {highSeverityCount > 0 && (
                              <Tag
                                color="error"
                                className="m-0 text-[10px] font-bold px-1.5 py-0"
                              >
                                {highSeverityCount} Critical
                              </Tag>
                            )}
                          </div>
                        </div>
                      </div>
                    ),
                  },
                  {
                    icon: (
                      <div
                        className={`w-7 h-7 flex items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
                          insight.globalStatus === "done"
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-600"
                            : insight.globalStatus === "failed"
                              ? "bg-rose-50 border border-rose-200 text-rose-600"
                              : "bg-slate-50 border border-slate-200 text-slate-400"
                        }`}
                      >
                        {insight.globalStatus === "failed" ? (
                          <XCircle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                      </div>
                    ),
                    title: (
                      <span className="font-bold text-sm text-slate-800">
                        Pipeline Concluded
                      </span>
                    ),
                    status: getStepStatus(3),
                    description: (
                      <div className="text-xs mt-1">
                        {insight.globalStatus === "done" && (
                          <div className="text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Successfully archived and completed</span>
                          </div>
                        )}
                        {insight.globalStatus === "failed" && (
                          <div className="text-rose-600 font-semibold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Failed scanning. Check logs</span>
                          </div>
                        )}
                        {insight.globalStatus === "processing" && (
                          <span className="text-slate-400 italic">
                            Streaming is active. Archiving pending...
                          </span>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            {/* Micro Quick Stats Summary Panel */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-bold uppercase tracking-wider">
                  Action Resolution Ratio
                </span>
                <span className="font-mono">
                  {approvedCount}/{totalAnomalies} Resolved
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{
                    width: `${totalAnomalies > 0 ? (approvedCount / totalAnomalies) * 100 : 0}%`,
                  }}
                />
                <div
                  className="bg-amber-500 h-full transition-all duration-500"
                  style={{
                    width: `${totalAnomalies > 0 ? (pendingCount / totalAnomalies) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="flex gap-4 mt-2 text-[10px] text-slate-500 font-medium">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Approved: {approvedCount}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>Pending: {pendingCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Incremental Data Alert Feed */}
          <div className={`${isWide ? "w-[58%]" : "w-full"} flex flex-col`}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-amber-50 text-amber-600 rounded-md">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-700 tracking-tight uppercase">
                  Detected Important Data History
                </h3>
              </div>
              <Badge
                count={pendingCount}
                className="site-badge-count-4"
                style={{ backgroundColor: "#f59e0b" }}
                title="Pending review items"
              />
            </div>

            {/* Scrollable Timeline Stream */}
            <div
              id="right-timeline-scroll"
              className="max-h-[520px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200"
            >
              {insight.historyEvents.length === 0 ? (
                <div className="py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-4">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <div className="space-y-1">
                        <p className="text-slate-600 font-semibold text-sm">
                          No detection events yet
                        </p>
                        <p className="text-slate-400 text-xs max-w-xs">
                          Waiting for stream data. As soon as ingestion occurs,
                          scanned matches will compile here.
                        </p>
                      </div>
                    }
                  />
                </div>
              ) : (
                <Timeline className="mt-2" items={timelineItems} />
              )}
            </div>
          </div>
        </div>
      </AntdCard>
    </div>
  );
}
