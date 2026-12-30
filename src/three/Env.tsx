import { Environment, Lightformer } from "@react-three/drei";

/** Offline studio lighting: softboxes rendered into an environment map */
export function Studio() {
  return (
    <>
      <ambientLight intensity={0.45} color="#fff0e4" />
      <directionalLight position={[-5, 6, 6]} intensity={1.7} color="#ffe6cc" />
      <directionalLight position={[6, 2, -4]} intensity={2.4} color="#ffc9a0" />
      <directionalLight position={[3, -2, 5]} intensity={0.35} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#24120d"]} />
        <Lightformer form="rect" intensity={3.2} position={[-6, 2, 4]} scale={[3, 8, 1]} target={[0, 0, 0]} color="#fff4e8" />
        <Lightformer form="rect" intensity={2.4} position={[6, 1, 2]} scale={[1.2, 9, 1]} target={[0, 0, 0]} color="#ffd9bd" />
        <Lightformer form="rect" intensity={2} position={[0, 7, 0]} scale={[9, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={1.6} position={[2, 3, 8]} scale={2.5} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} position={[0, -5, 2]} scale={[8, 2, 1]} target={[0, 0, 0]} color="#ff9d6e" />
        <Lightformer form="ring" intensity={2} position={[-3, 1, -7]} scale={3} target={[0, 0, 0]} color="#ffb38a" />
      </Environment>
    </>
  );
}
