import { Button, Modal, Slider, Space, Tooltip } from 'antd'
import ReactPlayer from 'react-player'

import { useMachine } from '@xstate/react'
import {
	Minimize2,
	PauseCircle,
	PlayCircle,
	Volume2,
	VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useMemo } from 'react'

import { createVideoMachine } from './VideoMachine'
import VideoMini from './VideoMini'

import styles from './VideoModal.module.scss'

interface VideoModalProps {
	url: string
	open: boolean
	onClose: () => void
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

export default function VideoModal({ url, open, onClose }: VideoModalProps) {
	const machine = useMemo(() => createVideoMachine(url), [url])
	const [state, send] = useMachine(machine)

	// синхронизация состояния
	useEffect(() => {
		send({ type: open ? 'OPEN' : 'CLOSE' })
	}, [open, send])

	// обработка клавиатурных событий
	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.code === 'Space') {
				e.preventDefault()
				send({ type: 'TOGGLE_PLAY' })
			}
			if (e.key.toLowerCase() === 'm') {
				e.preventDefault()
				send({ type: 'TOGGLE_MUTE' })
			}
			if (e.key === 'ArrowUp') {
				e.preventDefault()
				send({
					type: 'SET_VOLUME',
					value: clamp01(state.context.volume + 0.05),
				})
			}
			if (e.key === 'ArrowDown') {
				e.preventDefault()
				send({
					type: 'SET_VOLUME',
					value: clamp01(state.context.volume - 0.05),
				})
			}
			if (e.key === 'Escape') {
				onClose()
			}
		}

		window.addEventListener('keydown', handleKey)
		return () => window.removeEventListener('keydown', handleKey)
	}, [send, state.context.volume, onClose])

	const isOpen = state.matches('open')
	const isMinimized = state.matches({ open: 'minimized' })
	const { playing, muted, volume } = state.context

	const onVolumeChange = useCallback(
		(val: number | [number, number]) => {
			if (typeof val === 'number') {
				send({ type: 'SET_VOLUME', value: val / 100 })
			}
		},
		[send]
	)

	return (
		<>
			<Modal
				title='Video player'
				open={isOpen && !isMinimized}
				onCancel={onClose}
				footer={null}
				width={960}
				centered>
				<div style={{ display: 'grid', gap: 12 }}>
					<div className={styles.videoMax}>
						<ReactPlayer
							url={url}
							width='100%'
							height='100%'
							playing={playing}
							muted={muted}
							volume={volume}
							controls
						/>
					</div>

					<div className={styles.videoMax__controls}>
						<div className={styles.videoMax__controls_right}>
							<Space>
								<Tooltip title={playing ? 'Pause (Space)' : 'Play (Space)'}>
									<Button
										type='primary'
										icon={
											playing ? (
												<PauseCircle size={20} />
											) : (
												<PlayCircle size={20} />
											)
										}
										onClick={() => send({ type: 'TOGGLE_PLAY' })}>
										{playing ? 'Pause' : 'Play'}
									</Button>
								</Tooltip>

								<Tooltip title={muted ? 'Unmute (M)' : 'Mute (M)'}>
									<Button
										icon={muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
										onClick={() => send({ type: 'TOGGLE_MUTE' })}
									/>
								</Tooltip>
							</Space>
						</div>
						<div className={styles.videoMax__controls_left}>
							<Tooltip title='Mini (Compress)'>
								<Button
									icon={<Minimize2 size={20} />}
									onClick={() => send({ type: 'MINIMIZE' })}>
									Mini
								</Button>
							</Tooltip>
						</div>

						<div className={styles.videoMax__volume}>
							<span style={{ opacity: 0.7, width: 60 }}>Volume</span>
							<Slider
								className={styles.videoMax__volume_slider}
								aria-label='Volume'
								value={Math.round(volume * 100)}
								onChange={onVolumeChange}
							/>
						</div>
					</div>
				</div>
			</Modal>

			{isOpen && isMinimized && (
				<VideoMini
					url={url}
					playing={playing}
					muted={muted}
					onPlayPause={() => send({ type: 'TOGGLE_PLAY' })}
					onMute={() => send({ type: 'TOGGLE_MUTE' })}
					onRestore={() => send({ type: 'RESTORE' })}
					onClose={onClose}
				/>
			)}
		</>
	)
}
