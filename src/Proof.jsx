import { useRef, useState } from 'react';

// One file per achievement, e.g. src/proofs/rscene-2025.pdf.
const proofs = import.meta.glob('./proofs/*.{png,jpg,jpeg,webp,pdf}', { eager: true, import: 'default', query: '?url' });

export default function Proof({ slug, title }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [large, setLarge] = useState(false);
  const file = Object.keys(proofs).find(path => path.startsWith('./proofs/' + slug + '.'));
  return (
    <>
      <button className="btn proof-button" aria-haspopup="dialog" onClick={() => {
        setOpen(true);
        dialog.current.showModal();
      }}>
        <ion-icon name="document-text-outline" /> View Proof
      </button>
      <dialog ref={dialog} className="proof" aria-label={title} data-large={large}
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
        onClose={() => { setOpen(false); setLarge(false); }}>
        <article>
          <header>
            <h3>{title}</h3>
            {file && <button onClick={() => setLarge(!large)}>{large ? 'Restore' : 'Enlarge'}</button>}
            <button onClick={() => dialog.current.close()}>Close</button>
          </header>
          {!file ? <p>No supporting document is available yet.</p> : open && (
            <>
              {file.endsWith('.pdf')
                ? <iframe src={proofs[file]} title={title} />
                : <img src={proofs[file]} alt={title + ' supporting document'} />}
              <a href={proofs[file]} target="_blank" rel="noopener noreferrer">Open original</a>
            </>
          )}
        </article>
      </dialog>
    </>
  );
}
