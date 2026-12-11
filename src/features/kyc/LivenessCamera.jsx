import {
    useState,
    useRef,
    useEffect,
} from 'react'

import {
    Camera,
    RotateCcw,
} from 'lucide-react'

export default function LivenessCamera({ onCapture }) {
    const videoRef = useRef(null)
    const streamRef = useRef(null)

    const [active, setActive] = useState(false)
    const [preview, setPreview] = useState('')
    const [error, setError] = useState('')
    const [starting, setStarting] = useState(false)

    function stopCamera() {
        streamRef.current?.getTracks().forEach(track => {
            track.stop()
        })

        streamRef.current = null
    }

    useEffect(() => {
        return () => {
            streamRef.current?.getTracks().forEach(track => {
                track.stop()
            })
        }
    }, [])

    useEffect(() => {
        if (active && videoRef.current) {
            videoRef.current.srcObject = streamRef.current
        }
    }, [active])

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview)
            }
        }
    }, [preview])

    async function startCamera() {
        setError('')
        setStarting(true)

        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error('Camera unavailable')
            }

            stopCamera()

            streamRef.current =
                await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 640 },
                        height: { ideal: 640 },
                    },
                    audio: false,
                })

            setActive(true)
        } catch {
            setError(
                'Unable to access your camera. Check your browser permissions and try again.'
            )
        } finally {
            setStarting(false)
        }
    }

    function capturePhoto() {
        const video = videoRef.current

        if (!video?.videoWidth) {
            setError('Please wait for the camera to become ready.')
            return
        }

        const canvas = document.createElement('canvas')

        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const context = canvas.getContext('2d')

        context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
        )

        canvas.toBlob(blob => {
            if (!blob) {
                setError('Unable to capture your photo.')
                return
            }

            if (blob.size > 2 * 1024 * 1024) {
                setError('The captured image is too large. Please retry.')
                return
            }

            const file = new File(
                [blob],
                'selfie.jpg',
                { type: 'image/jpeg' }
            )

            setPreview(URL.createObjectURL(blob))

            onCapture(file)

            stopCamera()
            setActive(false)

        }, 'image/jpeg', 0.85)
    }

    function retakePhoto() {
        setPreview('')
        onCapture(null)
        startCamera()
    }

    return (
        <div className="flex flex-col items-center gap-4">

            <div className="relative size-[230px] sm:size-[280px] overflow-hidden rounded-full border-4 border-primary bg-primary-light flex items-center justify-center">

                {preview ? (

                    <img
                        src={preview}
                        alt="Captured selfie preview"
                        className="w-full h-full object-cover"
                    />

                ) : active ? (

                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                    />

                ) : (

                    <Camera
                        size={64}
                        strokeWidth={1}
                        className="text-primary-dark"
                    />

                )}

            </div>

            {error && (
                <p role="alert" className="text-sm text-red-700 text-center">
                    {error}
                </p>
            )}

            {preview ? (

                <button
                    type="button"
                    onClick={retakePhoto}
                    className="flex items-center gap-2 text-sm text-[#0876b9]"
                >
                    <RotateCcw size={18} />
                    Retake photo
                </button>

            ) : (

                <button
                    type="button"
                    disabled={starting}
                    onClick={active ? capturePhoto : startCamera}
                    className="flex items-center gap-2 rounded-xl bg-primary-light text-primary-dark px-5 py-3 text-sm font-medium"
                >
                    <Camera size={18} />

                    {starting
                        ? 'Starting camera...'
                        : active
                            ? 'Capture photo'
                            : 'Enable camera'}
                </button>

            )}

        </div>
    )
}