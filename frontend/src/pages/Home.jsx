import {auth,googleProvider} from "../../utils/firebase"
import { signInWithPopup } from "firebase/auth";
import api from "../../utils/axios"
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { Sidebar } from "../components/Sidebar";
import { ChatArea } from "../components/ChatArea";
import { Artifact } from "../components/Artifact";


const Home=()=>{
     const {userData}=useSelector(state=>state.user);
     const dispatch=useDispatch();
    const handleLogin=async(token)=>{
    try {
      const {data}=await api.post("/api/auth/login",{token})
      dispatch(setUserData(data))
    } catch (error) {
      console.log(error)
    }
  }
  
 
  const googleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const response = await api.post(
        "/api/auth/login",
        { token },
        { timeout: 15000 }
      );

      dispatch(setUserData(response.data));
    } catch (error) {
      console.error("Login failed:", {
        code: error.code,
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
      });
    }
  };

    return(
        <div className="flex h-screen  bg-[#0d0f14] text-white overflow-hidden ">
          <Sidebar/>
          <ChatArea/>
          <Artifact/>
          {!userData && 
           <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/60 backdrop-blur">
              <div className="w-[340px] bg-[#13151c] border rounded-2xl border-white/[0.08] p-7 flex flex-col gap-5">
                 <div className="flex flex-col gap-1">
                    <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
                        Welcome to CortexAI
                    </h2>
                    <p className="text-[13px] text-slate-500">
                        Please login to continue using the app.
                    </p>
                 </div>

                 <button   onClick={googleLogin}
                 className="w-full flex items-center justify-center gap-3 p-[11px] rounded-xl text-sm font-medium
                  text-black/90 transition-all duration-150 cursor-pointer bg-white hover:bg-gray-200 ">
                    <FcGoogle size={15}/>
                    Continue With Google
                 </button>
              </div>
           </div>
          }
        </div>
    )
}

export default Home;