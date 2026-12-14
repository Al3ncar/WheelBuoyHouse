# Roleta Casa da Boia

React + TypeScript + Vite + Sass.

```bash
npm install
npm run dev
```

## Estrutura

- `src/lib/wheel.ts`: lógica pura (sorteio, geometria, rotação final, cores)
- `src/hooks/useSpin.ts`: máquina de estados do giro (trava síncrona, animação, resultado)
- `src/components/wheel/Wheel.tsx`: desenho da roleta (canvas), sem lógica de sorteio
- `src/components/*Dialog.tsx`: modais de participantes e de resultado (`<dialog>` nativo)
- `src/state/`: participantes (Context) e persistência em `localStorage`
- `src/styles/`: tokens/base, roleta e modais
