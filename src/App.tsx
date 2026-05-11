import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import { MissionAccordion } from "./components/MissionAccordion";
import { RouteBlock } from "./components/RouteBlock";
import { loadGuideData } from "./lib/database";
import { readCompletedMissions, writeCompletedMissions } from "./lib/progress";
import { readCompletedRouteSteps, writeCompletedRouteSteps } from "./lib/routeProgress";
import type { GuideTab, Mission, RouteStep } from "./types";

export function App() {
  const [tabs, setTabs] = useState<GuideTab[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [routeSteps, setRouteSteps] = useState<RouteStep[]>([]);
  const [openMissionId, setOpenMissionId] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(() => readCompletedMissions());
  const [completedRouteSteps, setCompletedRouteSteps] = useState<Set<string>>(() =>
    readCompletedRouteSteps(),
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const didAutoScroll = useRef(false);

  useEffect(() => {
    loadGuideData()
      .then((data) => {
        setTabs(data.tabs);
        setMissions(data.missions);
        setRouteSteps(data.routeSteps);
        setOpenMissionId(null);
      })
      .catch((cause: Error) => {
        setError(cause.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    writeCompletedMissions(completed);
  }, [completed]);

  useEffect(() => {
    writeCompletedRouteSteps(completedRouteSteps);
  }, [completedRouteSteps]);

  const missionById = useMemo(
    () => new Map(missions.map((mission) => [mission.id, mission])),
    [missions],
  );

  const completedCount = missions.filter((mission) => completed.has(mission.id)).length;
  const freeRouteSteps = routeSteps.filter((step) => step.type !== "mission");
  const completedRouteCount = freeRouteSteps.filter((step) => completedRouteSteps.has(step.id)).length;

  const routedMissionIds = useMemo(
    () =>
      routeSteps
        .filter((step) => step.type === "mission" && step.missionId)
        .map((step) => step.missionId as string)
        .filter((missionId, index, missionIds) => missionIds.indexOf(missionId) === index),
    [routeSteps],
  );

  useEffect(() => {
    if (isLoading || error || didAutoScroll.current || routedMissionIds.length === 0) {
      return;
    }

    didAutoScroll.current = true;
    window.setTimeout(() => {
      scrollToNextPending(completed, undefined, "auto");
    }, 120);
  }, [completed, error, isLoading, routedMissionIds]);

  function toggleCompleted(missionId: string) {
    setCompleted((current) => {
      const next = new Set(current);
      if (next.has(missionId)) {
        next.delete(missionId);
      } else {
        next.add(missionId);
        window.setTimeout(() => {
          scrollToNextPending(next, missionId, "smooth");
        }, 160);
      }
      return next;
    });
  }

  function findNextPending(completedMissions: Set<string>, afterMissionId?: string) {
    const startIndex = afterMissionId
      ? Math.max(0, routedMissionIds.indexOf(afterMissionId) + 1)
      : 0;

    return (
      routedMissionIds
        .slice(startIndex)
        .find((missionId) => !completedMissions.has(missionId)) ??
      routedMissionIds.find((missionId) => !completedMissions.has(missionId)) ??
      null
    );
  }

  function scrollToNextPending(
    completedMissions: Set<string>,
    afterMissionId?: string,
    behavior: ScrollBehavior = "smooth",
  ) {
    const nextMissionId = findNextPending(completedMissions, afterMissionId);

    if (!nextMissionId) {
      return;
    }

    document.getElementById(`mission-${nextMissionId}`)?.scrollIntoView({
      behavior,
      block: "center",
    });
  }

  function toggleRouteStep(stepId: string) {
    setCompletedRouteSteps((current) => {
      const next = new Set(current);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  }

  function scrollToAct(tabId: string) {
    document.getElementById(`route-${tabId}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function renderRouteStep(step: RouteStep) {
    if (step.type === "mission" && step.missionId) {
      const mission = missionById.get(step.missionId);

      if (mission) {
        return (
          <div id={`mission-${mission.id}`} className="missionAnchor" key={step.id}>
            <MissionAccordion
              mission={mission}
              isOpen={openMissionId === mission.id}
              isCompleted={completed.has(mission.id)}
              onToggleOpen={() =>
                setOpenMissionId((current) => (current === mission.id ? null : mission.id))
              }
              onToggleCompleted={() => mission.status === "ready" && toggleCompleted(mission.id)}
            />
          </div>
        );
      }

      return (
        <RouteBlock
          key={step.id}
          step={{
            ...step,
            type: "warning",
            title: "Card de missão não encontrado",
            body: `O roteiro aponta para ${step.missionId}, mas esse card ainda não existe no banco.`,
          }}
          isCompleted={completedRouteSteps.has(step.id)}
          onToggleCompleted={() => toggleRouteStep(step.id)}
        />
      );
    }

    return (
      <RouteBlock
        key={step.id}
        step={step}
        isCompleted={completedRouteSteps.has(step.id)}
        onToggleCompleted={() => toggleRouteStep(step.id)}
      />
    );
  }

  return (
    <main className="appShell">
      <header className="topBar">
        <div>
          <span className="eyebrow">Rota passo a passo</span>
          <h1>Divinity Path</h1>
        </div>
        <div className="progressPill" title="Missões concluídas">
          <CheckCircle2 size={18} aria-hidden />
          {completedCount}/{missions.length}
        </div>
      </header>

      <section className="introBand">
        <BookOpen size={22} aria-hidden />
        <p>
          Um fluxo único para jogar sem ficar caçando abas: siga a rota de cima para baixo,
          abra o card da missão quando chegar nela e marque o que já foi resolvido.
        </p>
      </section>

      {isLoading && (
        <div className="statePanel">
          <Loader2 className="spin" size={26} aria-hidden />
          Carregando banco SQLite...
        </div>
      )}

      {error && <div className="statePanel errorPanel">{error}</div>}

      {!isLoading && !error && (
        <>
          <nav className="tabBar" aria-label="Atos do guia">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" onClick={() => scrollToAct(tab.id)}>
                <span>{tab.label}</span>
                <small>{tab.act}</small>
              </button>
            ))}
          </nav>

          <div className="routeProgress" aria-label="Progresso da rota">
            <span>Rota</span>
            <strong>
              {completedRouteCount}/{freeRouteSteps.length} passos livres
            </strong>
          </div>

          <section className="routeList" aria-label="Rota do jogo">
            {tabs.map((tab) => {
              const stepsForAct = routeSteps.filter((step) => step.actId === tab.id);

              return (
                <section className="actSection" id={`route-${tab.id}`} key={tab.id}>
                  <header className="actHeader">
                    <span className="eyebrow">{tab.act}</span>
                    <h2>{tab.label}</h2>
                    <p>{tab.description}</p>
                  </header>

                  <div className="routeItems">
                    {stepsForAct.length > 0 ? (
                      stepsForAct.map(renderRouteStep)
                    ) : (
                      <RouteBlock
                        step={{
                          id: `${tab.id}-empty`,
                          actId: tab.id,
                          type: "warning",
                          title: "Rota ainda não montada",
                          body: "Este ato já existe no banco, mas ainda falta definir a ordem ideal.",
                          missionId: null,
                        }}
                        isCompleted={false}
                        onToggleCompleted={() => undefined}
                      />
                    )}
                  </div>
                </section>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}
