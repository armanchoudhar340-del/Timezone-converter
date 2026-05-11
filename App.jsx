import { useState, useEffect } from 'react'

function App() {
  const [timeInput, setTimeInput] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [converted, setConverted] = useState(null)
  const [liveClock, setLiveClock] = useState(new Date())

  // Live clock ticking every second
  useEffect(() => {
    const timer = setInterval(() => setLiveClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Set today's date as default on mount
  useEffect(() => {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    setDateInput(`${yyyy}-${mm}-${dd}`)
  }, [])

  function handleUseNow() {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    setTimeInput(`${hours}:${minutes}`)

    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    setDateInput(`${yyyy}-${mm}-${dd}`)

    convertTime(`${hours}:${minutes}`, `${yyyy}-${mm}-${dd}`)
  }

  function handleTimeChange(e) {
    const newTime = e.target.value
    setTimeInput(newTime)
    if (newTime && dateInput) {
      convertTime(newTime, dateInput)
    } else {
      setConverted(null)
    }
  }

  function handleDateChange(e) {
    const newDate = e.target.value
    setDateInput(newDate)
    if (timeInput && newDate) {
      convertTime(timeInput, newDate)
    } else {
      setConverted(null)
    }
  }

  function convertTime(time, date) {
    const [hours, minutes] = time.split(':').map(Number)
    const [year, month, day] = date.split('-').map(Number)

    // Create a Date object with the user's local time
    const localDate = new Date(year, month - 1, day, hours, minutes, 0)

    // Get GMT time using UTC methods
    const gmtDate = new Date(localDate.toUTCString())

    // Get PST time (UTC - 8 hours) — note: this is standard PST, not PDT
    // We use Intl to get accurate PST/PDT
    const gmtResult = formatTimezone(localDate, 'UTC')
    const pstResult = formatTimezone(localDate, 'America/Los_Angeles')

    setConverted({
      gmt: gmtResult,
      pst: pstResult,
      localFormatted: formatLocalTime(localDate)
    })
  }

  function formatTimezone(date, timezone) {
    const options = {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }

    const dateOptions = {
      timeZone: timezone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }

    const shortOptions = {
      timeZone: timezone,
      timeZoneName: 'short'
    }

    const timeStr = date.toLocaleTimeString('en-US', options)
    const dateStr = date.toLocaleDateString('en-US', dateOptions)
    const tzName = date.toLocaleTimeString('en-US', shortOptions).split(' ').pop()

    // Split time and period
    const parts = timeStr.match(/(\d+:\d+:\d+)\s*(AM|PM)/i)
    const timePart = parts ? parts[1] : timeStr
    const period = parts ? parts[2] : ''

    return {
      time: timePart,
      period: period,
      date: dateStr,
      tzAbbr: tzName
    }
  }

  function formatLocalTime(date) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  function formatLiveClock(date) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    })
  }

  function getLocalTimezone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ')
    } catch {
      return 'Local Time'
    }
  }

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="site-header">
        <span className="site-header__badge">Timezone Tool</span>
        <h1 className="site-header__title">Time Converter</h1>
        <p className="site-header__subtitle">
          Pick a time below and see what it looks like in GMT and Pacific time.
        </p>
      </header>

      {/* Live Clock */}
      <div className="live-clock" id="live-clock">
        <span className="live-clock__dot"></span>
        <span className="live-clock__label">Your time ({getLocalTimezone()}):</span>
        <span className="live-clock__time">{formatLiveClock(liveClock)}</span>
      </div>

      {/* Input Section */}
      <section className="input-section" id="time-input-section">
        <label className="input-section__label" htmlFor="time-picker">
          Enter a time to convert
        </label>
        <div className="input-row">
          <div className="input-row__field">
            <input
              type="time"
              id="time-picker"
              value={timeInput}
              onChange={handleTimeChange}
              aria-label="Select time"
            />
          </div>
          <div className="input-row__date-field">
            <input
              type="date"
              id="date-picker"
              value={dateInput}
              onChange={handleDateChange}
              aria-label="Select date"
            />
          </div>
          <button
            className="now-btn"
            id="use-now-btn"
            onClick={handleUseNow}
            aria-label="Use current time"
          >
            Use Now
          </button>
        </div>
      </section>

      {/* Results or Empty State */}
      {converted ? (
        <>
          <div className="info-bar fade-in">
            <span className="info-bar__icon">ℹ️</span>
            <span>
              Showing conversions from your local timezone ({getLocalTimezone()})
            </span>
          </div>

          <div className="results-grid" id="results-section">
            {/* GMT Card */}
            <div className="result-card result-card--gmt fade-in fade-in--delay-1" id="gmt-card">
              <div className="result-card__header">
                <div className="result-card__icon">🌍</div>
                <div className="result-card__zone-info">
                  <span className="result-card__zone-name">GMT / UTC</span>
                  <span className="result-card__zone-full">Greenwich Mean Time</span>
                </div>
              </div>
              <div className="result-card__time">
                {converted.gmt.time}
                <span className="result-card__period">{converted.gmt.period}</span>
              </div>
              <div className="result-card__date">{converted.gmt.date}</div>
              <span className="result-card__offset">UTC +0:00</span>
            </div>

            {/* PST Card */}
            <div className="result-card result-card--pst fade-in fade-in--delay-2" id="pst-card">
              <div className="result-card__header">
                <div className="result-card__icon">🌊</div>
                <div className="result-card__zone-info">
                  <span className="result-card__zone-name">{converted.pst.tzAbbr}</span>
                  <span className="result-card__zone-full">Pacific Time (US)</span>
                </div>
              </div>
              <div className="result-card__time">
                {converted.pst.time}
                <span className="result-card__period">{converted.pst.period}</span>
              </div>
              <div className="result-card__date">{converted.pst.date}</div>
              <span className="result-card__offset">
                {converted.pst.tzAbbr === 'PDT' ? 'UTC -7:00' : 'UTC -8:00'}
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state" id="empty-state">
          <div className="empty-state__icon">🕐</div>
          <p className="empty-state__text">Pick a time above to see the conversion</p>
          <p className="empty-state__hint">Or click "Use Now" to grab your current time</p>
        </div>
      )}

      {/* Footer */}
      <footer className="site-footer">
        <p className="site-footer__text">
          Built with React · Uses your browser's <code>Date()</code> object · No data leaves your device
        </p>
      </footer>
    </div>
  )
}

export default App
