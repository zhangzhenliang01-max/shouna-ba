import { TopBar } from '../components/common'
import { TIPS } from '../tips'

export default function TipsPage() {
  return (
    <div className="page-wrap">
      <TopBar title="收纳技巧" />
      <div className="page">
        {TIPS.map((t, i) => (
          <div key={t.title} className="tips-item">
            <div className="tips-emoji">{t.emoji}</div>
            <div className="tips-main">
              <div className="tips-title">
                {i + 1}. {t.title}
                <span className="tips-tag">{t.tag}</span>
              </div>
              <div className="tips-content">{t.content}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
