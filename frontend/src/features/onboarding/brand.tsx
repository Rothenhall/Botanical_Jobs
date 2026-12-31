import styles from "./brand.module.css";

/** The product's logo, with the name in it. The ring stays the agent's own picture. */
export const Brand = ({ className }: { className?: string }) => (
  // Two ready sizes of one small picture, so there is nothing for next/image to do
  // eslint-disable-next-line @next/next/no-img-element
  <p className={className}><img className={styles.logo} src="/brand/botanical-lockup-1x.png" srcSet="/brand/botanical-lockup-1x.png 1x, /brand/botanical-lockup-2x.png 2x" width={176} height={34} alt="botanical." /></p>
);
