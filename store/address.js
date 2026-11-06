import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getAllAddress, saveOrUpdateAddress, deleteAddress, getUserNearAddress, getAllLabels, updateOrSaveLabel, deleteLabel } from '@/api/address'
import { DEFAULT_LAT, DEFAULT_LON } from '@/utils/constants'

export const useAddressStore = defineStore('address', () => {
  const addressList = ref([])
  const addressTagList = ref([])
  const userNearAddress = ref({})
  const chosenAddress = ref({})
  const defaultAddress = ref({
    loginLat: DEFAULT_LAT,
    loginLon: DEFAULT_LON,
    addressName: '万立科技大厦',
    systemDefault: true
  })

  const currentAddress = computed(() => {
    if (chosenAddress.value && Object.keys(chosenAddress.value).length) return chosenAddress.value
    return defaultAddress.value
  })

  const fetchAddressList = async () => {
    const data = await getAllAddress()
    addressList.value = data || []
    return data
  }

  const saveAddress = async (data) => {
    const res = await saveOrUpdateAddress(data)
    await fetchAddressList()
    return res
  }

  const removeAddress = async (data) => {
    await deleteAddress(data)
    await fetchAddressList()
  }

  const fetchNearAddress = async (params) => {
    const data = await getUserNearAddress(params)
    userNearAddress.value = data || {}
    return data
  }

  const fetchTagList = async () => {
    const data = await getAllLabels()
    addressTagList.value = data || []
    return data
  }

  const saveLabel = async (data) => {
    const res = await updateOrSaveLabel(data)
    await fetchTagList()
    return res
  }

  const removeLabel = async (data) => {
    await deleteLabel(data)
    await fetchTagList()
  }

  const setChosenAddress = (data) => {
    chosenAddress.value = data
    console.log('chosenAddress:', chosenAddress.value)
  }

  const clearChosenAddress = () => {
    chosenAddress.value = {}
  }

  return {
    addressList,
    addressTagList,
    userNearAddress,
    chosenAddress,
    defaultAddress,
    currentAddress,
    fetchAddressList,
    saveAddress,
    removeAddress,
    fetchNearAddress,
    fetchTagList,
    saveLabel,
    removeLabel,
    setChosenAddress,
    clearChosenAddress
  }
})
