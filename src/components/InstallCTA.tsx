import { FaDocker } from 'react-icons/fa6'
import { LuArrowRight } from 'react-icons/lu'
import { DockerInstallLink, PikaPodsLink } from './InstallLinks'
import './conversions.css'

export default function InstallCTA() {
  return (
    <section className="formats-install">
      <div>
        <h2>Set up your converter.</h2>
        <p>
          Convert and compress in a workspace you control. Run Transmute with Docker or choose managed hosting on PikaPods.
        </p>
      </div>
      <div className="formats-install-actions">
        <DockerInstallLink className="primary">
          <FaDocker aria-hidden="true" /> Install Transmute <LuArrowRight aria-hidden="true" />
        </DockerInstallLink>
        <PikaPodsLink className="formats-text-link">
          Host on PikaPods <LuArrowRight aria-hidden="true" />
        </PikaPodsLink>
        <small>Free software. Hosting is up to you.</small>
      </div>
    </section>
  )
}
