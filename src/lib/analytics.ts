type Action = 'install_click' | 'docker_commands_copied' | 'pikapods_click' | 'demo_completed'

type AnalyticsWindow = Window & {
  gtag?: (command: 'event', name: Action, parameters: { method: string; source_path: string }) => void
}

// Call from the action itself, before navigation. Only send the path and a fixed method.
export function trackAction(name: Action, method: string, sourcePath = window.location.pathname) {
  try {
    const analytics = window as AnalyticsWindow
    analytics.gtag?.('event', name, { method, source_path: sourcePath })
  } catch {
    // A blocked or malfunctioning tag must not interrupt navigation or clipboard feedback.
  }
}

export async function copyDockerCommands(commands: string) {
  const sourcePath = window.location.pathname
  await navigator.clipboard.writeText(commands)
  trackAction('docker_commands_copied', 'docker', sourcePath)
}
