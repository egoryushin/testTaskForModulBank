import { Button, Tooltip } from 'antd'
import {
	Maximize2,
	PauseCircle,
	PlayCircle,
	Volume2,
	VolumeX,
	X,
} from 'lucide-react'
import ReactPlayer from 'react-player'

import styles from './VideoModal.module.scss'

type VideoMiniProps = {
	url: string
	playing: boolean
	muted: boolean
	onPlayPause: () => void
	onMute: () => void
	onRestore: () => void
	onClose: () => void
}

export default function VideoMini({
	url,
	playing,
	muted,
	onPlayPause,
	onMute,
	onRestore,
	onClose,
}: VideoMiniProps) {
	return (
		<div
			className={styles.videoMini}
			role='dialog'
			aria-label='Mini video player'>
			<ReactPlayer
				url={url}
				width='100%'
				height='100%'
				playing={playing}
				muted={muted}
				controls={false}
				playsinline
				config={{ file: { forceHLS: true } }}
			/>

			<div className={styles.videoMini__toolbar}>
				<Tooltip title={playing ? 'Pause (Space)' : 'Play (Space)'}>
					<Button
						size='small'
						shape='round'
						onClick={onPlayPause}
						icon={
							playing ? <PauseCircle size={18} /> : <PlayCircle size={18} />
						}
					/>
				</Tooltip>

				<Tooltip title={muted ? 'Unmute (M)' : 'Mute (M)'}>
					<Button
						size='small'
						shape='round'
						onClick={onMute}
						icon={muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
					/>
				</Tooltip>

				<div style={{ flex: 1 }} />

				<Tooltip title='Restore'>
					<Button
						size='small'
						shape='round'
						onClick={onRestore}
						icon={<Maximize2 size={16} />}
					/>
				</Tooltip>

				<Tooltip title='Close (Esc)'>
					<Button
						size='small'
						shape='round'
						danger
						onClick={onClose}
						icon={<X size={16} />}
					/>
				</Tooltip>
			</div>
		</div>
	)
}
