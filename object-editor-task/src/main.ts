import { App } from "./App";
const container = document.getElementById('app')!;
const app = new App(container);

document.querySelectorAll<HTMLButtonElement>('#toolbar button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const shape = btn.dataset.shape as 'cube' | 'sphere' | 'cone';
    app.addShape(shape);
  });
});
