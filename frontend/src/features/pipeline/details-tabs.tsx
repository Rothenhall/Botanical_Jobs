import { fileUrl, type Schemas } from "@/api/client";
import { OutsideLink } from "@/components/button/button";
import { DownloadButton } from "@/components/download-button";
import { Icon } from "@/components/icon/icon";
import { clock, day, dayInSentence, isAhead, pay } from "@/lib/format";
import styles from "./details.module.css";

type Detail = Schemas["ApplicationDetail"];

/** Everything that happened, newest first */
export const Timeline = ({ application: { timeline } }: { application: Detail }) => (
  <ol className={styles.timeline}>
    {timeline.toReversed().map((entry, i) => <li key={`${entry.at}${timeline.length - i}`} data-kind={entry.kind}><i /><span>{entry.text}</span><time dateTime={entry.at}>{day(entry.at)}, {clock(entry.at)}</time></li>)}
  </ol>
);

/** Why the agent picked it, what might not fit, and the posting as it was read */
export function Job({ application: { fit, place, pay: offer, closesAt, description, url, stage } }: { application: Detail }) {
  const facts = [place, (offer && pay(offer)) || "Pay not listed", closesAt && isAhead(closesAt) ? `Closes ${dayInSentence(closesAt)}` : null].filter(Boolean);
  return (
    <div className={styles.reading}>
      {fit ? (
        <>
          <h3>Why the agent picked it</h3>
          <ul className={styles.fit}>
            {fit.reasons.map((reason) => <li key={reason}><Icon name="check" />{reason}</li>)}
            {fit.concerns.map((concern) => <li key={concern} className={styles.concern}><Icon name="dash" /><span><span className="visually-hidden">Might not fit: </span>{concern}</span></li>)}
          </ul>
        </>
      ) : <p>{stage === "queued" ? "The agent hasn’t read this posting yet, so it has no match score." : "You added this one, so it has no match score."}</p>}
      <h3>The posting</h3>
      <p>{facts.join(". ")}</p>
      {description.map((paragraph, i) => <p key={i} className={styles.posting}>{paragraph}</p>)}
      <div><OutsideLink href={url}>Open the posting</OutsideLink></div>
    </div>
  );
}

/** Exactly what the employer got, and the proof that it arrived */
export function Sent({ application: { id, company, submittedAt, submittedBy, resume, answers, evidence, stage } }: { application: Detail }) {
  if (submittedBy === "you" && !resume && !answers.length) return <p className={styles.quiet}>You applied to this one yourself, so there is no record of what was sent.</p>;
  return (
    <div className={styles.reading}>
      {!submittedAt && <p>{stage === "finished" ? "Nothing was sent." : resume || answers.length ? "Nothing has been sent yet. This is what the agent has ready." : "Nothing has been sent yet. The agent writes a résumé for this job first."}</p>}
      {resume && (
        <>
          <h3>Résumé</h3>
          <p>Written for this job. {resume.formatName}, {resume.photoIncluded ? "with your photo" : "no photo"}.</p>
          <div><DownloadButton address={fileUrl.applicationResume(id)} name={`Résumé for ${company}.pdf`}>Download résumé</DownloadButton></div>
        </>
      )}
      {answers.length > 0 && <><h3>Answers on the form</h3><dl className={styles.facts}>{answers.map(({ question, answer, source }) => <div key={question}><dt>{question}</dt><dd>{answer}<small>{source.kind === "you" ? "Entered by you" : `From ${source.name}`}</small></dd></div>)}</dl></>}
      {submittedAt && <><h3>Proof</h3><p>{evidence ? <>Confirmation page{evidence.reference && <>, reference <b>{evidence.reference}</b></>}. Captured {dayInSentence(evidence.capturedAt)} at {clock(evidence.capturedAt)}.</> : submittedBy === "you" ? "You recorded this yourself." : "The company’s site showed no confirmation to save."}</p></>}
    </div>
  );
}
