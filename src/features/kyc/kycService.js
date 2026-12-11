import api from '../../services/api'

export async function getCountries() {
    const response = await api.get('/kyc/countries')
    return response.data
}

export async function getKycStatus() {
    const response = await api.get('/kyc/status')
    return response.data
}

export async function updateKycProfile(data) {
    const response = await api.put('/kyc/profile', data)
    return response.data
}

export async function verifyNigerianIdentity(data) {
    const response = await api.post(
        '/kyc/identity/nigeria',
        data
    )

    return response.data
}

export async function verifyInternationalIdentity(data) {
    const formData = new FormData()

    formData.append('documentType', data.documentType)
    formData.append('front', data.front)

    if (data.back) {
        formData.append('back', data.back)
    }

    const response = await api.post(
        '/kyc/identity/international',
        formData
    )

    return response.data
}

export async function submitLiveness(selfie) {
    const formData = new FormData()

    formData.append('selfie', selfie)

    const response = await api.post(
        '/kyc/liveness',
        formData
    )

    return response.data
}