import os
from collections.abc import Iterator

from dotenv import load_dotenv
from murf import Murf, MurfRegion

load_dotenv()

SAMPLE_RATE = 2000


def stream_speech(text: str) -> Iterator[bytes]:
    """Generate Japanese speech and yield audio chunks from Murf."""
    api_key = os.getenv("MURF_API_KEY")
    voice_id = os.getenv("MURF_JAPANESE_VOICE_ID")

    if not api_key:
        raise ValueError("Murf API key not configured")

    if not voice_id:
        raise ValueError("The voice Id key not configured")

    client = Murf(api_key=api_key, region=MurfRegion.GLOBAL)

    audio_stream = client.text_to_speech.stream(
        text=text, voice_id=voice_id, model="falcon-2.1", locale="ja-JP", format="MP3"
    )

    yield from audio_stream
