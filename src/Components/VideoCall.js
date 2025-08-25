import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import "../Styles/VideoCall.css";

const socket = io("https://meetblink-api.onrender.com");

export default function VideoCall() {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const signalQueueRef = useRef([]);

  const [status, setStatus] = useState("Connecting...");
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  const processQueue = async () => {
    while (signalQueueRef.current.length > 0) {
      const data = signalQueueRef.current.shift();
      await handleSignal(data);
    }
  };

  const handleSignal = async (data) => {
    if (!pcRef.current) {
      signalQueueRef.current.push(data);
      return;
    }
    try {
      if (data.sdp) {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(data.sdp));
        if (data.sdp.type === "offer") {
          const answer = await pcRef.current.createAnswer();
          await pcRef.current.setLocalDescription(answer);
          socket.emit("signal", { sdp: pcRef.current.localDescription });
        }
      } else if (data.candidate) {
        await pcRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    } catch (err) {
      console.error("Error handling signal:", err);
    }
  };

  const startCall = async (initiator) => {
    pcRef.current = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    pcRef.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("signal", { candidate: event.candidate });
      }
    };

    pcRef.current.ontrack = (event) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
    };

    if (!streamRef.current) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
    }

    if (localVideoRef.current) localVideoRef.current.srcObject = streamRef.current;
    streamRef.current.getTracks().forEach((track) => pcRef.current.addTrack(track, streamRef.current));

    if (initiator) {
      const offer = await pcRef.current.createOffer();
      await pcRef.current.setLocalDescription(offer);
      socket.emit("signal", { sdp: pcRef.current.localDescription });
    }
  };

  const resetConnection = () => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    signalQueueRef.current = [];
  };

  const reconnect = async () => {
    resetConnection();
    if (!streamRef.current) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = streamRef.current;
    }
    socket.emit("rejoin");
  };

  useEffect(() => {
    socket.on("status", (msg) => setStatus(msg));

    socket.on("paired", async ({ initiator }) => {
      setStatus("Paired! Starting video...");
      resetConnection();
      await startCall(initiator);
      await processQueue();
    });

    socket.on("signal", handleSignal);
    socket.on("chat", (msg) => setMessages((prev) => [...prev, { sender: "Partner", text: msg }]));

    reconnect();

    return () => {
      socket.off("status");
      socket.off("paired");
      socket.off("signal");
      socket.off("chat");
    };
  }, []);

  const sendMessage = () => {
    if (chatInput.trim()) {
      socket.emit("chat", chatInput);
      setMessages((prev) => [...prev, { sender: "You", text: chatInput }]);
      setChatInput("");
    }
  };

  const nextPartner = () => {
    socket.emit("next");
    setMessages([]);
    resetConnection();
  };

  return (
    <div className="video-chat-container">
      {/* Left: Videos */}
      <div className="videos-container">
        <video ref={localVideoRef} autoPlay muted playsInline className="video-box" />
        <video ref={remoteVideoRef} autoPlay playsInline className="video-box" />
      </div>

      {/* Right: Chat */}
      <div className="chat-container">
        {/* Status inside chat */}
        <div className="chat-status">{status}</div>

        {/* Messages */}
        <div className="messages">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`message ${m.sender === "You" ? "you" : "partner"}`}
            >
              {m.text}
            </div>
          ))}
        </div>

        {/* Input row with Next button */}
        <div className="chat-input-row">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
          />
          <button onClick={sendMessage}>Send</button>
          <button onClick={nextPartner}>Next</button>
        </div>
      </div>
    </div>
  );
}
