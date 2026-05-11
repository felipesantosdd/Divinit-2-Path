import { Check, ChevronDown, MapPin, Users } from "lucide-react";
import type { Mission } from "../types";

type MissionAccordionProps = {
  mission: Mission;
  isOpen: boolean;
  isCompleted: boolean;
  onToggleOpen: () => void;
  onToggleCompleted: () => void;
};

export function MissionAccordion({
  mission,
  isOpen,
  isCompleted,
  onToggleOpen,
  onToggleCompleted,
}: MissionAccordionProps) {
  const continuesInAnotherAct = mission.startActId !== mission.endActId;
  const isDraft = mission.status === "draft";
  const categoryLabel = {
    main: "Principal",
    side: "Secundaria",
    character: "Personagem",
  }[mission.category];

  return (
    <article className={`mission ${isCompleted ? "missionCompleted" : ""} ${isDraft ? "missionDraft" : ""}`}>
      <div className="missionHeader">
        <button
          className="missionToggle"
          type="button"
          onClick={onToggleOpen}
          title={isDraft ? "Rascunho: roteiro detalhado pendente" : undefined}
        >
          <span>
            <span className="missionKicker">{mission.act}</span>
            <strong>{mission.title}</strong>
            <span className={`actBadge ${continuesInAnotherAct ? "actBadgeCarry" : ""}`}>
              {continuesInAnotherAct
                ? `Continua em ${mission.endActLabel}`
                : `Fecha em ${mission.endActLabel}`}
            </span>
            <span className={`categoryBadge category-${mission.category}`}>
              {categoryLabel}
            </span>
            {isDraft && <span className="draftBadge">Rascunho</span>}
          </span>
          <ChevronDown className={isOpen ? "chevronOpen" : ""} size={22} aria-hidden />
        </button>

        <button
          className="completeButton"
          type="button"
          aria-pressed={isCompleted}
          onClick={onToggleCompleted}
          disabled={isDraft}
          title={
            isDraft
              ? "Roteiro detalhado pendente"
              : isCompleted
                ? "Marcar como pendente"
                : "Marcar como concluida"
          }
        >
          <Check size={18} aria-hidden />
          <span>{isDraft ? "Pendente" : isCompleted ? "Concluida" : "Concluir"}</span>
        </button>
      </div>

      {isOpen && (
        <div className="missionBody">
          <p className="summary">{mission.summary}</p>

          <div className="metaGrid">
            <span>
              <MapPin size={16} aria-hidden />
              {mission.location}
            </span>
            <span>Nivel {mission.suggestedLevel}</span>
            <span>
              {`${mission.startActLabel} -> ${mission.endActLabel}`}
            </span>
            {mission.nextQuest && <span>Proxima: {mission.nextQuest}</span>}
          </div>

          <section className="sectionBlock">
            <h3>Objetivos</h3>
            <ul className="compactList">
              {mission.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </section>

          <section className="sectionBlock">
            <h3>
              <Users size={16} aria-hidden />
              NPCs importantes
            </h3>
            <div className="npcList">
              {mission.npcs.map((npc) => (
                <span key={npc}>{npc}</span>
              ))}
            </div>
          </section>

          <section className="sectionBlock">
            <h3>Passo a passo</h3>
            <ol className="stepList">
              {mission.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {mission.tips.length > 0 && (
            <section className="sectionBlock">
              <h3>Dicas</h3>
              <ul className="compactList">
                {mission.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
