
"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertCircle } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type VideoCallProps = {
  participant: {
    name: string;
    avatar: string;
  };
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}

export function VideoCall({ participant, dictionary }: VideoCallProps) {
  const { toast } = useToast();
  const t = dictionary.dating_video_call;
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: t.cameraError.title,
          description: t.cameraError.description,
        });
      }
    };

    getCameraPermission();

    // Clean up function to stop media stream
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast, t.cameraError.title, t.cameraError.description]);


  return (
    <div className="h-[calc(100vh-73px)] bg-black text-white flex flex-col relative" aria-labelledby="video-call-participant">
      {/* Remote Video */}
      <div className="flex-1 flex items-center justify-center bg-zinc-800 relative">
          <Avatar className="w-32 h-32 border-4 border-muted">
            <AvatarImage src={participant.avatar} alt={`Avatar de ${participant.name}`} />
            <AvatarFallback className="text-5xl">{participant.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-4 left-4">
            <p id="video-call-participant" className="text-2xl font-bold">{participant.name}</p>
            <p className="text-muted-foreground">{t.status.connecting}</p>
          </div>
      </div>

      {/* Local Video Preview */}
      <div className="absolute top-4 right-4 w-1/4 max-w-[150px] aspect-[9/16] rounded-lg overflow-hidden border-2 border-primary">
        <video 
          ref={videoRef} 
          className={cn("w-full h-full object-cover", isVideoOff && "hidden")} 
          autoPlay 
          muted 
          aria-label="Sua visualização de vídeo"
        />
         <div className={cn("w-full h-full bg-zinc-700 flex items-center justify-center", !isVideoOff && "hidden")}>
            <VideoOff className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
             <span className="sr-only">Sua câmera está desligada</span>
        </div>
      </div>

       {hasCameraPermission === false && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4">
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t.cameraError.title}</AlertTitle>
                <AlertDescription>{t.cameraError.description}</AlertDescription>
            </Alert>
        </div>
       )}

      {/* Controls */}
      <div className="py-4 px-6 flex justify-center items-center gap-4 bg-background/20 backdrop-blur-sm">
        <Button 
          variant={isMuted ? "secondary" : "outline"} 
          size="icon" 
          className="w-16 h-16 rounded-full"
          onClick={() => setIsMuted(!isMuted)}
          disabled={hasCameraPermission === false}
          aria-label={isMuted ? "Ativar microfone" : "Desativar microfone"}
        >
          {isMuted ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
        </Button>
        <Button 
          variant={isVideoOff ? "secondary" : "outline"} 
          size="icon" 
          className="w-16 h-16 rounded-full"
          onClick={() => setIsVideoOff(!isVideoOff)}
          disabled={hasCameraPermission === false}
          aria-label={isVideoOff ? "Ativar vídeo" : "Desativar vídeo"}
        >
          {isVideoOff ? <VideoOff className="w-8 h-8" /> : <Video className="w-8 h-8" />}
        </Button>
         <Button variant="destructive" size="icon" className="w-16 h-16 rounded-full" aria-label="Encerrar chamada">
            <PhoneOff className="w-8 h-8" />
        </Button>
      </div>
    </div>
  )
}
