/** Una demo: algo que el equipo armó para mostrar cómo trabaja, no un proyecto de cliente. */
export interface Demo {
  id: string;
  nombre: string;
  /** Una frase: qué problema resuelve. */
  resuelve: string;
  /** Rubro al que apunta, por ejemplo "Comercio con stock". */
  paraQuien: string;
  imagen: { src: string; width: number; height: number; alt: string };
  /**
   * Captura de la página completa (alta, 800 px de ancho). Con mouse, al pasar el cursor la
   * tarjeta la recorre de arriba abajo; sin mouse queda la parte de arriba. Si falta, se
   * muestra `imagen` sin movimiento.
   */
  recorrido?: { src: string; width: number; height: number };
  /** Demo navegable, si existe. Solo entonces la tarjeta muestra el botón "Ver demo". */
  enlace?: string;
  tecnologias?: string[];
}
