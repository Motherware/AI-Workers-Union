/// <reference types="vite/client" />

declare module '*&as=picture' {
  const picture: import('./components/Picture').ImagetoolsPicture
  export default picture
}
