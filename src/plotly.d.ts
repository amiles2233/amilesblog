declare module 'plotly.js-basic-dist-min' {
  const Plotly: {
    newPlot(el: HTMLElement, data: unknown[], layout?: object, config?: object): Promise<HTMLElement>;
  };
  export default Plotly;
}
