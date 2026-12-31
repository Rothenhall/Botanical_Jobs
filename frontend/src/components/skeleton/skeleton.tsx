import type { CSSProperties } from "react";
import styles from "./skeleton.module.css";

/** The shape of something that is loading */
export const Bone = ({ width = "100%", height = 14, radius = 7 }: { width?: CSSProperties["width"]; height?: CSSProperties["height"]; radius?: number }) => (
  <i className={styles.bone} style={{ width, height, borderRadius: radius }} aria-hidden="true" />
);

/** A list row that is loading: a picture and two lines */
export const BoneRow = () => (
  <span className={styles.row}><Bone width={44} height={44} radius={12} /><span><Bone width="58%" /><Bone width="34%" height={12} /></span></span>
);
