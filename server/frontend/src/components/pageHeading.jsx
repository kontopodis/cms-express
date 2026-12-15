function PageHeading({ title, subtitle, action }) {
  return <div className="page-heading"><div><p className="eyebrow">MANAGEMENT</p><h1>{title}</h1><p className="muted">{subtitle}</p></div>{action}</div>;
}

export default PageHeading