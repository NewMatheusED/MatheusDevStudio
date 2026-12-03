"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { STEP_ANCHORS, sceneState, stackScale, type SceneStep } from "@/lib/scene";

const SCENE_ID = "cena";
/** pontos onde a rolagem assenta: abertura, as três camadas e o início do fechamento */
const SNAP_POINTS = [0, ...STEP_ANCHORS, 0.93];
const StepContext = createContext<SceneStep>(0);

/** Etapa atual da cena: 0 abertura, 1..3 camadas, 4 fechamento. */
export const useSceneStep = () => useContext(StepContext);

/** Só para testes e para quem precisa fixar uma etapa fora da cena. */
export const SceneStepProvider = StepContext.Provider;

function scrollToProgress(progress: number) {
  const scene = document.getElementById(SCENE_ID);
  if (!scene) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: scene.offsetTop + (scene.offsetHeight - window.innerHeight) * progress,
    behavior: reduce ? "auto" : "smooth",
  });
}

/** Rola a página até a camada pedida (1 interface, 2 api, 3 infra). */
export function goToStep(step: 1 | 2 | 3) {
  scrollToProgress(STEP_ANCHORS[step - 1]);
}

/**
 * Área alta com conteúdo fixo na tela. A rolagem vira estado (lib/scene) e o estado
 * é publicado como variáveis CSS e data-step; toda a aparência fica em app/scene.css.
 */
export function LayersScene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<SceneStep>(0);

  useEffect(() => {
    const scene = ref.current;
    if (!scene) return;
    const stack = scene.querySelector<HTMLElement>(".stack");

    const update = () => {
      const rect = scene.getBoundingClientRect();
      const state = sceneState(-rect.top / (rect.height - window.innerHeight));
      // variáveis vão direto no elemento: nada de render do React a cada quadro
      scene.style.setProperty("--open", String(state.open));
      scene.style.setProperty("--flat", String(state.flat));
      scene.style.setProperty("--s", stackScale(stack?.clientWidth ?? 0, window.innerWidth).toFixed(3));
      setStep(state.step);
    };

    const onPointer = (e: PointerEvent) => {
      scene.style.setProperty("--tx", `${((e.clientX / window.innerWidth - 0.5) * 10).toFixed(2)}deg`);
      scene.style.setProperty("--ty", `${((0.5 - e.clientY / window.innerHeight) * 8).toFixed(2)}deg`);
      scene.style.setProperty("--mx", `${e.clientX}px`);
      scene.style.setProperty("--my", `${e.clientY}px`);
    };

    // Quando a rolagem para entre duas etapas, termina o movimento na etapa da direção
    // em que a pessoa ia: um gesto = uma camada, sem precisar rolar duas vezes.
    const hasScrollEnd = "onscrollend" in window;
    let lastY = window.scrollY;
    let dir = 1;
    let timer: number | undefined;
    const settle = () => {
      const rect = scene.getBoundingClientRect();
      const p = -rect.top / (rect.height - window.innerHeight);
      if (p <= 0.01 || p >= SNAP_POINTS[SNAP_POINTS.length - 1]) return; // fora da cena ou no fechamento
      const nearest = SNAP_POINTS.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
      if (Math.abs(nearest - p) < 0.012) return; // já está numa etapa
      const target =
        Math.abs(nearest - p) < 0.03
          ? nearest
          : dir > 0
            ? SNAP_POINTS.find((a) => a > p)!
            : [...SNAP_POINTS].reverse().find((a) => a < p)!;
      scrollToProgress(target);
    };
    const onScroll = () => {
      dir = window.scrollY === lastY ? dir : window.scrollY > lastY ? 1 : -1;
      lastY = window.scrollY;
      update();
      // sem scrollend (navegadores antigos) espera a rolagem parar por um instante
      if (!hasScrollEnd) {
        window.clearTimeout(timer);
        timer = window.setTimeout(settle, 180);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (hasScrollEnd) window.addEventListener("scrollend", settle);
    window.addEventListener("resize", update);
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", settle);
      window.clearTimeout(timer);
      window.removeEventListener("resize", update);
      if (fine) window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <StepContext.Provider value={step}>
      <div id={SCENE_ID} ref={ref} className="scene" data-step={step}>
        <div className="scene-sticky">
          <div className="scene-stage">{children}</div>
        </div>
      </div>
    </StepContext.Provider>
  );
}
