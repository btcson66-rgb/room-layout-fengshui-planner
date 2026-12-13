// Deployment checks registration. Google processing is a separate observation.
// Never retry registered sitemaps on age alone, even when downloads are unconfirmed.
export function resolveSitemapOutcome({
  failureCount = 0,
  submittedCount = 0,
  registeredCount = 0,
  stuckCount = 0,
  alerts = [],
} = {}) {
  // 提交本身失敗 = 管線壞了。這一條是紅線，永遠 exit 1。
  if (failureCount > 0) {
    return {
      status: 'failed',
      message: alerts.join(' '),
      stuck: stuckCount > 0,
      exitCode: 1,
    };
  }

  const stuckNote = stuckCount > 0
    ? ` Search Console has never reported a download for ${stuckCount} sitemap entr${stuckCount === 1 ? 'y' : 'ies'}`
      + '. Review 每日健檢 and the Search Console details before any manual resubmission.'
    : '';

  if (submittedCount > 0) {
    return {
      status: 'submitted-and-verified',
      message: `Submitted ${submittedCount} sitemap requests and read back ${registeredCount} existing entries.${stuckNote}`,
      stuck: stuckCount > 0,
      exitCode: 0,
    };
  }

  if (stuckCount > 0) {
    return {
      status: 'registered-never-fetched',
      message: `Read back ${registeredCount} registered sitemap entries.${stuckNote}`,
      stuck: true,
      exitCode: 0,
    };
  }

  return {
    status: 'already-registered',
    message: `Read back ${registeredCount} registered sitemap entries; no repeat PUT was needed.`,
    stuck: false,
    exitCode: 0,
  };
}

// The final release verdict must use the same success boundary as the
// submission step. GSC not reporting a download is monitored separately;
// an API/auth/PUT failure must still block the release.
export function isSuccessfulSitemapSubmissionStatus(status) {
  return status === 'submitted-and-verified'
    || status === 'already-registered'
    || status === 'registered-never-fetched';
}
