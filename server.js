const express = require('express');
const cors = require('cors');
const ytdl = require('@distube/ytdl-core');
const yts = require('yt-search'); 
const app = express();

app.use(cors());

app.get('/api/real-download', async (req, res) => {
    let url = req.query.url;
    const format = req.query.format;
    const qualityPref = req.query.quality || 'highest'; // รับค่าความชัดจากหน้าเว็บ

    try {
        let isYouTube = ytdl.validateURL(url);

        if (!isYouTube) {
            console.log("กำลังค้นหาเพลงสำหรับ:", url);
            const r = await yts(url); 
            const video = r.videos[0];
            if (!video) return res.status(404).send("หาเพลงที่ใกล้เคียงไม่พบครับ");
            url = video.url; 
        }

        const info = await ytdl.getInfo(url);
        let title = info.videoDetails.title.replace(/[^\w\sก-๙]/gi, ''); 

        if (format === 'mp4') {
            // โหลดวิดีโอ (เลือกความชัดตามที่ผู้ใช้กดมา)
            let videoQuality = qualityPref === 'lowest' ? 'lowestvideo' : 'highestvideo';
            
            // เพื่อให้มั่นใจว่าไฟล์วิดีโอมีเสียงแน่ๆ สำหรับผู้เริ่มต้น เราจะใช้ filter 'audioandvideo'
            res.header('Content-Disposition', `attachment; filename="${encodeURIComponent(title)}.mp4"`);
            ytdl(url, { filter: 'audioandvideo', quality: 'highest' }).pipe(res);
            
        } else {
            // โหลด MP3 (จัดเต็มความชัดสูงสุดเสมอ)
            res.header('Content-Disposition', `attachment; filename="${encodeURIComponent(title)}.mp3"`);
            ytdl(url, { filter: 'audioonly', quality: 'highestaudio' }).pipe(res);
        }
    } catch (error) {
        console.error("Error:", error);
        res.status(500).send("เกิดข้อผิดพลาดในการดึงข้อมูล ลิงก์อาจติดลิขสิทธิ์หรือระบบป้องกัน");
    }
});

app.listen(3000, () => {
    console.log('🚀 Premium Downloader System Ready at Port 3000');
});