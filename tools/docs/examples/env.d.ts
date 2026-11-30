// The devtools package source imports its stylesheet as an inline string.
declare module '*.css?inline' {
  const css: string;

  export default css;
}
