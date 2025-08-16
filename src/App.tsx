import { Button, ConfigProvider } from 'antd'
import { useState } from 'react'

import VideoModal from './components/VideoModal/VideoModal'

import style from './app.module.scss'

function App() {
	const [open, setOpen] = useState(false)
	return (
		<>
			<ConfigProvider
				theme={{ token: { colorPrimary: '#1677ff', borderRadius: 12 } }}>
				<div className={style.main}>
					<h1>Video Player</h1>
					<Button type='primary' size='large' onClick={() => setOpen(true)}>
						Play Video
					</Button>
					<VideoModal
						open={open}
						onClose={() => setOpen(false)}
						url={import.meta.env.VITE_VIDEO_URL}
					/>
				</div>
			</ConfigProvider>
		</>
	)
}

export default App
