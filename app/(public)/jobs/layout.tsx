import { Footer } from "@/components/landing/footer"
import Header from "@/components/landing/header"
export default function  JobLayout ({children}:{children:React.ReactNode}) {
    return(
        <div className=" min-h-screen flex flex-col justify-between" >
            <Header/>
            {children}
            <Footer/>
        </div>
    )
} 