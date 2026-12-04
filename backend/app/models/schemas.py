from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


ALLOWED_STATES = {"Tamil Nadu", "Karnataka", "Kerala"}
ALLOWED_KARNATAKA_CITIES = {"bengaluru", "bangalore"}


class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    email: Optional[str] = Field(default=None, max_length=160)
    address: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)


class ProjectCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    categoryId: str = Field(min_length=1, max_length=100)
    categoryName: Optional[str] = None
    description: str = Field(min_length=5, max_length=5000)
    location: str = Field(min_length=2, max_length=200)
    city: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=2, max_length=100)
    price: str = Field(min_length=1, max_length=100)
    priceType: Literal["fixed", "starting", "range"] = "starting"
    materials: List[str] = Field(default_factory=list)
    duration: str = Field(default="", max_length=100)
    completionDate: str = Field(default="", max_length=50)
    status: Literal["completed", "in_progress", "upcoming"] = "completed"
    coverImage: str = Field(min_length=5)
    published: bool = True


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    categoryId: Optional[str] = None
    categoryName: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    price: Optional[str] = None
    priceType: Optional[Literal["fixed", "starting", "range"]] = None
    materials: Optional[List[str]] = None
    duration: Optional[str] = None
    completionDate: Optional[str] = None
    status: Optional[Literal["completed", "in_progress", "upcoming"]] = None
    coverImage: Optional[str] = None
    published: Optional[bool] = None


class GalleryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    published: Optional[bool] = None


class CategoryCreate(BaseModel):
    categoryName: str = Field(min_length=2, max_length=100)
    description: str = Field(default="", max_length=500)


class AppointmentCreate(BaseModel):
    clientName: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phoneNumber: str = Field(min_length=8, max_length=20)
    date: str = Field(min_length=8, max_length=20)
    time: str = Field(min_length=3, max_length=30)
    state: str
    city: str = Field(min_length=2, max_length=100)
    service: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=5, max_length=2000)
    additionalMessage: Optional[str] = Field(default="", max_length=1000)

    @field_validator("state")
    @classmethod
    def validate_state(cls, v: str) -> str:
        if v not in ALLOWED_STATES:
            raise ValueError(
                "JM INTERIOR provides services only in Tamil Nadu, Bengaluru (Karnataka), and Kerala."
            )
        return v

    @field_validator("city")
    @classmethod
    def validate_city(cls, v: str, info) -> str:
        state = info.data.get("state")
        if state == "Karnataka" and v.strip().lower() not in ALLOWED_KARNATAKA_CITIES:
            raise ValueError("In Karnataka, appointments are currently available only in Bengaluru.")
        return v.strip()


class AppointmentStatusUpdate(BaseModel):
    status: Literal["Pending", "Confirmed", "Completed", "Cancelled"]


class RescheduleRequestCreate(BaseModel):
    requestedDate: str = Field(min_length=8, max_length=20)
    requestedTime: str = Field(min_length=3, max_length=30)
    reason: str = Field(min_length=3, max_length=500)


class RescheduleDecision(BaseModel):
    decision: Literal["approved", "rejected"]


class CommentCreate(BaseModel):
    comment: str = Field(min_length=1, max_length=1500)


class CommentModerate(BaseModel):
    moderationStatus: Literal["approved", "hidden"]


class RatingCreate(BaseModel):
    rating: int = Field(ge=1, le=5)


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=8, max_length=20)
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=10, max_length=3000)
