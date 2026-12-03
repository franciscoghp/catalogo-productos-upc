/** Mensaje de confirmación que sobrevive a una navegación dentro de la app. */
let message = "";

export const setFlash = (text: string): void => {
  message = text;
};
export const peekFlash = (): string => message;
export const clearFlash = (): void => {
  message = "";
};
