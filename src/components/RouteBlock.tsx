import { AlertTriangle, Check, Flag, Footprints } from "lucide-react";
import type { RouteStep } from "../types";

type RouteBlockProps = {
  step: RouteStep;
  isCompleted: boolean;
  onToggleCompleted: () => void;
};

const iconByType = {
  step: Footprints,
  warning: AlertTriangle,
  point_of_no_return: Flag,
  mission: Footprints,
};

const labelByType = {
  step: "Passo",
  warning: "Aviso",
  point_of_no_return: "Ponto sem retorno",
  mission: "Missão",
};

export function RouteBlock({ step, isCompleted, onToggleCompleted }: RouteBlockProps) {
  const Icon = iconByType[step.type];

  return (
    <article className={`routeBlock route-${step.type} ${isCompleted ? "routeDone" : ""}`}>
      <button
        className="routeCheck"
        type="button"
        aria-pressed={isCompleted}
        onClick={onToggleCompleted}
        title={isCompleted ? "Marcar passo como pendente" : "Marcar passo como concluído"}
      >
        <Check size={17} aria-hidden />
      </button>

      <div className="routeContent">
        <span className="routeKicker">
          <Icon size={15} aria-hidden />
          {labelByType[step.type]}
        </span>
        <h3>{step.title}</h3>
        {step.body && <p>{step.body}</p>}
      </div>
    </article>
  );
}
