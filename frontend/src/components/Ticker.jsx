export default function Ticker({ items }) {
  if (!items.length) {
    return (
      <div className="ticker idle">
        <span className="ticker-label">
          <i />
          эфир
        </span>
        <p>лента подключена, новые лоты появятся здесь</p>
      </div>
    )
  }

  const unit = items.map((title) => `новый лот — ${title}`).join('     ·     ')
  const text = `${unit}     ·     ${unit}`

  return (
    <div className="ticker">
      <span className="ticker-label">
        <i />
        эфир
      </span>
      <div className="ticker-window">
        <div className="ticker-track">
          <span>{text}</span>
          <span>{text}</span>
        </div>
      </div>
    </div>
  )
}
