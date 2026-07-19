import { lazy, Suspense, useState } from "react";
import { DrawingProvider } from "./store/drawingStore";
import DataInsightStatusWidget from "./components/DataInsightStatusWidget";
import { message } from "antd";

const DEFAULT_INSIGHT = {
  id: "ds-94821",
  title: "Cloud Telemetry Ingestion Hub",
  globalStatus: "processing",
  initializedAt: "08:15:10 AM",
  firstDataAt: "08:16:32 AM",
  startedBy: "Senior Analyst Sarah",
  totalBatchesProcessed: 8,
  historyEvents: [
    {
      eventId: "evt-a01",
      timestamp: "08:18:44 AM",
      sourceName: "Kafka Streaming - Node West",
      detectedItems: [
        {
          id: "item-1",
          name: "Anomalous temperature swing on Server Rack C",
          severity: "high",
          status: "approved",
        },
        {
          id: "item-2",
          name: "Unscheduled SSH root authentication probe",
          severity: "high",
          status: "pending",
        },
        {
          id: "item-3",
          name: "Memory heap limit caution (exceeded 82%)",
          severity: "low",
          status: "pending",
        },
      ],
    },
    {
      eventId: "evt-a02",
      timestamp: "08:21:12 AM",
      sourceName: "API Access Broker v4",
      detectedItems: [
        {
          id: "item-4",
          name: "Multi-factor authentication failure cluster (IP: 99.112.5.3)",
          severity: "medium",
          status: "pending",
        },
        {
          id: "item-5",
          name: "Rapid file creation on private folder '/docs/root'",
          severity: "low",
          status: "pending",
        },
      ],
    },
  ],
};

const INITIAL_MEMBERS: any[] = [
  {
    memberId: "mem-sarah",
    name: "Sarah Jenkins",
    role: "Senior Analyst",
    totalRowsImported: 8400,
    totalBatchesCount: 18,
    contributionPercentage: 45.4,
    anomaliesAssigned: 24,
    anomaliesResolved: 22,
    primaryDataSource: "Kafka Streaming - Node West",
  },
  {
    memberId: "mem-alex",
    name: "Alex Rivera",
    role: "Lead Engineer",
    totalRowsImported: 5320,
    totalBatchesCount: 14,
    contributionPercentage: 28.8,
    anomaliesAssigned: 16,
    anomaliesResolved: 14,
    primaryDataSource: "API Access Broker v4",
  },
  {
    memberId: "mem-chen",
    name: "Chen Wei",
    role: "Data Scientist",
    totalRowsImported: 2950,
    totalBatchesCount: 8,
    contributionPercentage: 15.9,
    anomaliesAssigned: 12,
    anomaliesResolved: 11,
    primaryDataSource: "AWS Kinesis Ingress Pipeline",
  },
  {
    memberId: "mem-marcus",
    name: "Marcus Vance",
    role: "Operations Analyst",
    totalRowsImported: 1830,
    totalBatchesCount: 5,
    contributionPercentage: 9.9,
    anomaliesAssigned: 8,
    anomaliesResolved: 5,
    primaryDataSource: "Shopify Bulk Import",
  },
];

export default function App() {
  const [insight, setInsight] = useState<any>(DEFAULT_INSIGHT);
  const [members, setMembers] = useState<any[]>(INITIAL_MEMBERS);

  // Individual item approval inside a specific batch
  const handleApproveItem = (eventId: string, itemId: string) => {
    let assignedAnalystName = "";

    setInsight((prev) => {
      const updatedEvents = prev.historyEvents.map((event) => {
        if (event.eventId === eventId) {
          const updatedItems = event.detectedItems.map((item) => {
            if (item.id === itemId) {
              assignedAnalystName = item.assignedTo || "";
              return { ...item, status: "approved" as const };
            }
            return item;
          });
          return { ...event, detectedItems: updatedItems };
        }
        return event;
      });
      return { ...prev, historyEvents: updatedEvents };
    });

    // If it's not explicitly assigned, pick a random member for this resolution
    if (!assignedAnalystName) {
      const randomMember = members[Math.floor(Math.random() * members.length)];
      assignedAnalystName = randomMember.name;
    }

    setMembers((prevMembers) => {
      return prevMembers.map((m) => {
        if (
          m.name.toLowerCase().includes(assignedAnalystName.toLowerCase()) ||
          assignedAnalystName.toLowerCase().includes(m.name.toLowerCase())
        ) {
          return {
            ...m,
            anomaliesAssigned: Math.max(
              m.anomaliesAssigned,
              m.anomaliesResolved + 1,
            ),
            anomaliesResolved: m.anomaliesResolved + 1,
          };
        }
        return m;
      });
    });

    message.success("Item successfully approved and marked as resolved!");
  };

  // Individual item assignment
  const handleAssignItem = (
    eventId: string,
    itemId: string,
    assignee: string,
  ) => {
    setInsight((prev) => {
      const updatedEvents = prev.historyEvents.map((event) => {
        if (event.eventId === eventId) {
          const updatedItems = event.detectedItems.map((item) => {
            if (item.id === itemId) {
              return {
                ...item,
                status: "assigned" as const,
                assignedTo: assignee,
              };
            }
            return item;
          });
          return { ...event, detectedItems: updatedItems };
        }
        return event;
      });
      return { ...prev, historyEvents: updatedEvents };
    });

    setMembers((prevMembers) => {
      let matched = false;
      const updated = prevMembers.map((m) => {
        if (
          m.name.toLowerCase().includes(assignee.toLowerCase()) ||
          assignee.toLowerCase().includes(m.name.toLowerCase())
        ) {
          matched = true;
          return {
            ...m,
            anomaliesAssigned: m.anomaliesAssigned + 1,
          };
        }
        return m;
      });

      if (!matched && assignee.trim()) {
        const newMember: MemberPerformanceData = {
          memberId: `mem-${Math.random().toString(36).substring(2, 9)}`,
          name: assignee.trim(),
          role: "Analyst",
          totalRowsImported: 240,
          totalBatchesCount: 1,
          contributionPercentage: 0,
          anomaliesAssigned: 1,
          anomaliesResolved: 0,
          primaryDataSource: "Ad-hoc Telemetry Alert",
        };
        return [...updated, newMember];
      }

      return updated;
    });

    message.info(`Assigned alert to analyst "${assignee}"`);
  };

  // Handle manual "Sync State" trigger within the widget
  const handleRefreshWorkflow = () => {
    message.success("Synchronized workflow state with telemetry queue.");
  };
  return (
    <div>
      <DataInsightStatusWidget
        insight={DEFAULT_INSIGHT}
        onApproveItem={handleApproveItem}
        onAssignItem={handleAssignItem}
        onRefreshWorkflow={handleRefreshWorkflow}
      />
    </div>
  );
}
