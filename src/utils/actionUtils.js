import axios from 'axios'
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';

export const actionProcess = async (actionName,data,selectedItems) => {
    // convert selectedItems (objects) into ids first
const selectedIds = selectedItems.map(s => s.id)

// then filter using ids
const selectedData = data.filter(item => selectedIds.includes(item.id))
    // const selectedData = data.filter(item => selectedItems.includes(item.id)) 
    console.log('selectedData',selectedData)
    const headers = {'Content-Type': 'text/plain'};
    const reqObj = selectedData.map(item=>({
                    ReprocessDoc:{
                        Sender: item.senderId,
                        Receiver: item.receiverId,
                        MessageType: item.msgType,
                        TransactionType: item.transactionType,
                        InputFileName: item.fileName
                    }
                }))  
    console.log('req obj',reqObj)
        if(actionName === 'Re Process'){
            if(selectedItems.length === 0){
                alert('please select at least one record')
            }else{
                try{
                    const response = await axios.post(process.env.VUE_APP_REPROCESS_URI,JSON.stringify(reqObj),{headers})
                    console.log('re process response',response)
                    if(response.status === 200){
                        const Store = useShowDocumentsStore()
                        await Store.loadData()
                        toast.success("Reprocess successfully", {
                            position: 'top-right',
                            autoClose: 3000,
                        });
                    }
                }catch(e){
                    console.log('error',e)
                    toast.warning("Error Reprocessing item!!", {
                        position: 'top-right',
                        autoClose: 3000,
                    });
                } 
            }
        }
}