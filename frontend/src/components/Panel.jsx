// A framed section with a title tab. The frame itself is drawn by the theme.
export default function Panel({ title, icon: Icon, className = "", children, ...rest }) {
  return (
    <section className={`panel ${className}`} {...rest}>
      <header className="panel-title">
        {Icon && <Icon weight="bold" aria-hidden="true" />}
        <h2>{title}</h2>
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}
