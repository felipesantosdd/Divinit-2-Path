export type GuideTab = {
  id: string;
  label: string;
  act: string;
  description: string;
};

export type Mission = {
  id: string;
  tabId: string;
  category: "main" | "side" | "character";
  status: "draft" | "ready";
  title: string;
  location: string;
  suggestedLevel: number;
  act: string;
  startActId: string;
  endActId: string;
  startActLabel: string;
  endActLabel: string;
  nextQuest: string | null;
  summary: string;
  objectives: string[];
  npcs: string[];
  steps: string[];
  tips: string[];
};

export type RouteStep = {
  id: string;
  actId: string;
  type: "step" | "mission" | "warning" | "point_of_no_return";
  title: string;
  body: string;
  missionId: string | null;
};
