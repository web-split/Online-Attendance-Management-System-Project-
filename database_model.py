from datetime import datetime
from extension import db  
# --------------------- MODELS --------------------- #
class StudentAuth(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    username = db.Column(db.String(100), unique=True, nullable=False)
    enrollment = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(100), nullable=False)
    courses = db.relationship("StudentCourse", backref="student", lazy=True)
    attendance_records = db.relationship("Attendance", backref="student", lazy=True)
    def to_dict(self):
        return{
            "id":self.id,
            "name":self.name,
            "username":self.username,
            "enrollment":self.enrollment,
            "password":self.password
        }
class TeacherAuth(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    username = db.Column(db.String(100), unique=True, nullable=False)
    department = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    subject = db.Column(db.String(100), nullable=False)  
    courses = db.relationship("Course", backref="teacher", lazy=True)
    toattendance=db.relationship("Attendance",backref="get",lazy=True)
    def to_dict(self):
        return{
            "id":self.id,
            "teacher_name":self.name,
            "username":self.username,
            "department":self.department,
            "password":self.password,
            "expertise":self.subject
        }
class Subject(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey("course.id"), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    teacher_id = db.Column(db.Integer, db.ForeignKey("teacher_auth.id")) 
    subject_student_subject=db.relationship("StudentSubject",backref="grab",lazy=True)
    attendances = db.relationship("Attendance", backref="subject_info", lazy=True)
    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "course_id": self.course_id,
            "semester": self.semester,
        }
class Course(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    number_of_subjects = db.Column(db.Integer, nullable=False)
    hod = db.Column(db.String(100), nullable=False)
    teacher_id = db.Column(db.Integer, db.ForeignKey("teacher_auth.id"))
    student_links = db.relationship("StudentCourse", backref="course", lazy=True)
    attendance_links = db.relationship("Attendance", backref="course_info", lazy=True)
    subjects = db.relationship("Subject", backref="course", lazy=True)
    def to_dict(self):
        return{
            "id":self.id,
            "course_name":self.name,
            "semester":self.semester,
            "paper":self.number_of_subjects,
            "hod":self.hod,
        }
class StudentCourse(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("student_auth.id"))
    course_id = db.Column(db.Integer, db.ForeignKey("course.id"))
class StudentSubject(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("student_auth.id"))
    subject_id = db.Column(db.Integer, db.ForeignKey("subject.id"))
class Attendance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("student_auth.id"))
    course_id = db.Column(db.Integer, db.ForeignKey("course.id"))
    subject_id = db.Column(db.Integer, db.ForeignKey("subject.id"))  
    teacher_id=db.Column(db.Integer,db.ForeignKey("teacher_auth.id"))
    status = db.Column(db.String(10), nullable=False)
    date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    time = db.Column(db.Time, nullable=False, default=datetime.utcnow().time)
    def to_dict(self):
        return {
            "id": self.id,
            "status": self.status,
            "date": self.date,
            "time": self.time
        }