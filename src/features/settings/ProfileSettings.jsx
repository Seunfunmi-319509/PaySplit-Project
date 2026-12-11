import { useState } from 'react'

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import { UserRound, Camera } from 'lucide-react'

import {
    updateProfile,
    uploadProfileImage,
    removeProfileImage,
} from './settingsService'

import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

import getApiError from '../../utils/getApiError'

export default function ProfileSettings({
    profile,
    kycStatus,
}) {
    const queryClient = useQueryClient()

    const [firstName, setFirstName] = useState(
        profile.firstName ?? ''
    )

    const [lastName, setLastName] = useState(
        profile.lastName ?? ''
    )

    const [phoneNumber, setPhoneNumber] = useState(
        profile.phoneNumber ?? ''
    )

    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const namesLocked = kycStatus === 'approved'

    const imageUrl =
        profile.profileImageUrl ??
        profile.avatarUrl

    async function refreshProfile() {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ['profile'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['dashboard'],
            }),
        ])
    }

    const profileMutation = useMutation({
        mutationFn: updateProfile,

        onSuccess: async () => {
            await refreshProfile()
            setMessage('Profile updated successfully.')
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    const imageMutation = useMutation({
        mutationFn: image =>
            image
                ? uploadProfileImage(image)
                : removeProfileImage(),

        onSuccess: async () => {
            await refreshProfile()
            setMessage('Profile image updated.')
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleImage(event) {
        const image = event.target.files?.[0]

        event.target.value = ''

        if (!image) return

        setError('')
        setMessage('')

        if (![
            'image/jpeg',
            'image/png',
            'image/webp',
        ].includes(image.type)) {
            setError('Select a JPG, PNG or WebP image.')
            return
        }

        if (image.size > 5 * 1024 * 1024) {
            setError('The image must not exceed 5 MB.')
            return
        }

        imageMutation.mutate(image)
    }

    function handleSubmit(event) {
        event.preventDefault()

        setError('')
        setMessage('')

        const data = {}

        if (!namesLocked) {
            if (firstName.trim() !== profile.firstName) {
                data.firstName = firstName.trim()
            }

            if (lastName.trim() !== profile.lastName) {
                data.lastName = lastName.trim()
            }
        }

        if (
            phoneNumber.trim() &&
            phoneNumber.trim() !== profile.phoneNumber
        ) {
            data.phoneNumber = phoneNumber.trim()
        }

        if (!Object.keys(data).length) {
            setMessage('No changes to save.')
            return
        }

        profileMutation.mutate(data)
    }

    return (
        <section className="space-y-6">

            <div>

                <h2 className="text-xl font-semibold">
                    Personal Information
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                    Manage your personal and contact information.
                </p>

            </div>

            <div className="flex flex-wrap items-center gap-4">

                <div className="flex size-20 items-center justify-center overflow-hidden rounded-full bg-primary-light">

                    {imageUrl ? (

                        <img
                            src={imageUrl}
                            alt="Your profile"
                            className="size-full object-cover"
                        />

                    ) : (

                        <UserRound size={36} />

                    )}

                </div>

                <div className="space-y-2">

                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm">

                        <Camera size={18} />

                        {imageMutation.isPending
                            ? 'Updating...'
                            : 'Change Photo'}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImage}
                            disabled={imageMutation.isPending}
                            className="sr-only"
                        />

                    </label>

                    {imageUrl && (

                        <button
                            disabled={imageMutation.isPending}
                            onClick={() => {
                                setError('')
                                setMessage('')
                                imageMutation.mutate(null)
                            }}
                            className="block text-sm text-red-700"
                        >
                            Remove Photo
                        </button>

                    )}

                </div>

            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <div className="grid gap-4 sm:grid-cols-2">

                    <Input
                        label="First Name"
                        value={firstName}
                        onChange={event =>
                            setFirstName(event.target.value)
                        }
                        disabled={namesLocked}
                        required
                    />

                    <Input
                        label="Last Name"
                        value={lastName}
                        onChange={event =>
                            setLastName(event.target.value)
                        }
                        disabled={namesLocked}
                        required
                    />

                </div>

                {namesLocked && (

                    <p className="text-xs text-text-secondary">
                        Verified names cannot be changed here.
                    </p>

                )}

                <Input
                    label="Email Address"
                    type="email"
                    value={profile.email ?? ''}
                    readOnly
                />

                <Input
                    label="Phone Number"
                    type="tel"
                    value={phoneNumber}
                    onChange={event =>
                        setPhoneNumber(event.target.value)
                    }
                />

                {error && (

                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>

                )}

                {message && (

                    <p role="status" className="text-sm text-green-700">
                        {message}
                    </p>

                )}

                <Button
                    type="submit"
                    isLoading={profileMutation.isPending}
                >
                    Save Changes
                </Button>

            </form>

        </section>
    )
}