import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getAllAddress, saveOrUpdateAddress, deleteAddress, getUserNearAddress, getAllLabels, updateOrSaveLabel, deleteLabel } from '@/api/address'

export const useAddressStore = defineStore('address', () => {
  const addressList = ref([])
  const addressTagList = ref([])
  const userNearAddress = ref({})
  const chosenAddress = ref({})
  const defaultAddress = ref({
    loginLat: 37.788308,
    loginLon: 112.56496,
    addressName: '万立科技大厦',
    systemDefault: true
  })

  const currentAddress = computed(() => {
    if (chosenAddress.value && Object.keys(chosenAddress.value).length) return chosenAddress.value
    return defaultAddress.value
  })

  async function fetchAddressList() {
    const data = await getAllAddress()
    addressList.value = data || []
    return data
  }

  async function saveAddress(data) {
    const res = await saveOrUpdateAddress(data)
    await fetchAddressList()
    return res
  }

  async function removeAddress(data) {
    await deleteAddress(data)
    await fetchAddressList()
  }

  async function fetchNearAddress(params) {
    const data = await getUserNearAddress(params)
    userNearAddress.value = data || {}
    return data
  }

  async function fetchTagList() {
    const data = await getAllLabels()
    addressTagList.value = data || []
    return data
  }

  async function saveLabel(data) {
    const res = await updateOrSaveLabel(data)
    await fetchTagList()
    return res
  }

  async function removeLabel(data) {
    await deleteLabel(data)
    await fetchTagList()
  }

  function setChosenAddress(data) {
    chosenAddress.value = data
  }

  function clearChosenAddress() {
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
