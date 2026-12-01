import { useEffect } from "react"
import ChatInput  from "./ChatInput"
import { MessageList } from "./MessageList"
import { Nav } from "./Nav"
import { useDispatch, useSelector } from "react-redux"
import getMessage from "../features/getMessage"
import { setArtifacts, setMessages } from "../redux/messageSlice"

export const ChatArea=()=>{
    const {selectedConversation}=useSelector(state=>state.conversation)
    const dispatch=useDispatch();
    useEffect(()=>{
      const getMesg=async()=>{
        if(!selectedConversation?._id){
          dispatch(setMessages([]));
          dispatch(setArtifacts([]));
          return;
        }
        if(selectedConversation.title=="New Chat") return;
        const data= await getMessage(selectedConversation?._id)
        dispatch(setMessages(data));
        const latestArtifactMessage=[...data].reverse().find(msg=>msg.artifacts && msg.artifacts.length >0)
        dispatch(setArtifacts(latestArtifactMessage?.artifacts || []))
      }
      getMesg()
    },[selectedConversation?._id])
    return(
        <div className="flex-1 flex flex-col min-w-0">
             <Nav/>
             <MessageList/>
             <ChatInput/>
        </div>
    )
}
