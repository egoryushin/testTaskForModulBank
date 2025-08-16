import { assign, createMachine } from 'xstate'

export type VideoContext = {
	url: string
	playing: boolean
	muted: boolean
	volume: number
}

export type VideoEvent =
	| { type: 'OPEN' }
	| { type: 'CLOSE' }
	| { type: 'TOGGLE_PLAY' }
	| { type: 'TOGGLE_MUTE' }
	| { type: 'SET_VOLUME'; value: number }
	| { type: 'MINIMIZE' }
	| { type: 'RESTORE' }

// хелпер для громкости (ограничение)
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

export const createVideoMachine = (url: string) =>
	createMachine({
		types: {} as {
			context: VideoContext
			events: VideoEvent
		},

		id: 'video',
		context: { url, playing: true, muted: false, volume: 0.8 },
		initial: 'closed',
		states: {
			closed: {
				on: { OPEN: 'open.normal' },
			},
			open: {
				initial: 'normal',
				on: {
					CLOSE: 'closed',

					TOGGLE_PLAY: {
						actions: assign({
							playing: ({ context }) => !context.playing,
						}),
					},

					TOGGLE_MUTE: {
						actions: assign({
							muted: ({ context }) => !context.muted,
						}),
					},

					SET_VOLUME: {
						actions: assign({
							volume: ({ event }) => clamp01(event.value),
							muted: ({ event }) => clamp01(event.value) === 0,
						}),
					},
				},
				states: {
					normal: {
						on: { MINIMIZE: 'minimized' },
					},
					minimized: {
						on: { RESTORE: 'normal' },
					},
				},
			},
		},
	})
