import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; onFail: () => void; onOpen: () => void }

/** Some computers have 3D turned off. They get a photo of the camera instead of a blank page. */
export class Backup extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail()
  }

  render() {
    if (!this.state.failed) return this.props.children
    // The button beside it does the same, for anyone not using a mouse.
    return <img className="still" src="/camera.webp" alt="" draggable={false} onClick={this.props.onOpen} />
  }
}
