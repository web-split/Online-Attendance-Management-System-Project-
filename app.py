from flask import Flask, jsonify, request, render_template, session, redirect, url_for
from datetime import datetime
import pytz
india_tz = pytz.timezone("Asia/Kolkata")
current_time = datetime.now(india_tz)
from extension import db  
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///student_teacher_attendance.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.secret_key = 'your_super_secret_key_here'
db.init_app(app)  
from database_model import StudentAuth, TeacherAuth, Attendance, Course, StudentCourse, StudentSubject, Subject
with app.app_context():
    db.create_all()
@app.route('/')
def index():
    return render_template('index.html')
@app.route("/sauth")
def sauth():
    return render_template("studentauth.html")
@app.route("/tauth")
def tauth():
    return render_template("teacherauth.html")
@app.route("/studentportal")
def sportal():
    if 'student_id' not in session:
        return render_template("unauthorized.html") 
    return render_template("sportal.html")
@app.route("/teacherportal")
def tportal():
    if 'teacher_id' not in session:
        return render_template("unauthorized.html")  
    return render_template("tportal.html")
@app.route('/sauth/api/register', methods=['POST'])
def registerStudent():
    data=request.get_json()
    if not data:
        return jsonify({'Error':'Missing Credentials'}),400
    newStudent=StudentAuth(name=data['sname'],username=data['susername'],password=data['spassword'],enrollment=data['senum'])
    db.session.add(newStudent)
    db.session.commit()
    return jsonify(newStudent.to_dict()),201 
@app.route('/sauth/api/login', methods=['POST','GET'])
def loginStudent():
    if request.method=='POST':
        data = request.get_json()
        if not data or 'susername' not in data or 'spassword' not in data:
            return jsonify({'error': 'Missing Credentials'}), 400
        user = StudentAuth.query.filter_by(username=data['susername']).first()
        if user and user.password == data['spassword']:  
            session['student_id'] = user.id  
            print(user.to_dict())
            return jsonify({'message': '✅ Login Successful', 'student': user.to_dict()}), 200
        else:
            return jsonify({'error': '❌ Invalid Username or Password'}), 401
    else:
        senduser=StudentAuth.query.get(session.get('student_id'))
        return jsonify({"student":senduser.to_dict()})    
@app.route("/tauth/api/register",methods=['POST'])
def registerTeacher():
    data=request.get_json()
    if not data:
        return jsonify({"Error":"Missing Credntials"}),400
    newTeacher=TeacherAuth(name=data['tname'],username=data['tusername'],password=data['tpassword'],department=data['tprofession'],subject=data['tsubject'])
    db.session.add(newTeacher)
    db.session.commit()
    return jsonify(newTeacher.to_dict()),201 
@app.route("/tauth/api/login",methods=['POST'])
def loginTeacher():
    data= request.get_json()
    if not data or 'tusername' not in data or 'tpassword' not in data:
        return jsonify({"error":"Missing Credentials , Difficulty finding such Teacher"}),400
    teacher=TeacherAuth.query.filter_by(username=data['tusername']).first()
    if teacher and teacher.password ==data['tpassword']:
        session['teacher_id'] = teacher.id  
        return jsonify({"Message":"Successful Login ",'teacher':teacher.to_dict()}),200
    else:
        return jsonify({"error":"Invalid username or password"}),401
@app.route("/student/api/edit-profile",methods=['POST'])
def studentedit_profile():
    data=request.get_json()
    userId=data["user_id"]
    print(userId,"->localstorage :",data['user_id'] )
    if not userId:
        return jsonify({"Error":"User Id Missing "})
    print("Looking for student ID:", userId)
    user=StudentAuth.query.filter_by(id=userId).first()
    print("Student Found:", user.id,user.name)
    if not user:
        return jsonify({"error":"User not found"})
    user.name,user.username,user.password,user.enrollment=data['name'],data['username'],data['password'],data['enrollment']
    db.session.commit()
    print("Updated student:", user.to_dict())
    return jsonify({"message": "Profile updated successfully!",'update_local':user.to_dict()}), 200
@app.route("/teacher/api/edit-profile",methods=['POST'])
def edit_profile():
    data=request.get_json()
    print(data)
    userId=data["user_id"]
    print(userId,"->localstorage :",data['user_id'] )
    if not userId:
        return jsonify({"Error":"User Id Missing "})
    user=TeacherAuth.query.filter_by(id=userId).first()
    if not user:
        return jsonify({"error":"User not found"})
    user.name,user.username,user.password,user.department=data['name'],data['username'],data['password'],data['department']
    db.session.commit()
    print(TeacherAuth.query.all())
    return jsonify({"message": "Profile updated successfully!",'update_local':user.to_dict()}), 200
@app.route("/teacher/api/add-course", methods=["POST"])
def add_course():
    try:
        data = request.get_json()
        cname = data.get("ncourse")
        semester = data.get("nsemester")
        hod = data.get("nhod")
        paper = data.get("npaper")
        subject_names=data['subject_list']
        if not cname or not semester or not hod or not paper:
            return jsonify({"error": "All fields are required"}), 400
        existing_course = Course.query.filter_by(name=cname, semester=semester).first()
        if existing_course:
            return jsonify({"error": "Course with the same semester and paper already exists!"}), 409  
        new_course = Course(name=cname, semester=semester, number_of_subjects=len(subject_names),hod=hod,teacher_id=
                            session.get('teacher_id'))
        db.session.add(new_course)
        db.session.commit()
        for name in subject_names:
            subject=Subject(name=name,course_id=new_course.id,semester=semester,teacher_id=session.get('teacher_id'))    
            db.session.add(subject)
            db.session.commit()
        return jsonify({"message": "Course added successfully!", "course": new_course.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
@app.route("/teacher/api/get-course")
def get_course():
    courses = Course.query.all()
    courses_data = []
    teacher_id=session['teacher_id']
    teacher=TeacherAuth.query.get(teacher_id)
    for obj in courses:
        thisSubject = ""
        subject_list = []
        subjects = Subject.query.filter_by(course_id=obj.id).all()
        for singlesubject in subjects:
            subject_list.append(singlesubject.name)
        for sub in subject_list:
            print(f"teacher-id:{teacher_id}  \nHis expertise= {teacher.subject} His name= {teacher.name} comparing to this subject = *{sub}*")
            if sub == teacher.subject:
                thisSubject = sub
                print("\nVola course ka subject aur teacher ka subject match kr gaya aur wo hai\n", thisSubject)
                break  
        courses_data.append({
            "id": obj.id,
            "course": obj.name,
            "semester": obj.semester,
            "hod": obj.hod,
            "nsubject": obj.number_of_subjects,
            "created_by": obj.teacher.name,
            "teachersubject": obj.teacher.subject,
            "thisSubject": thisSubject,
            "allsubjects": subject_list,
        })
    return jsonify(courses_data)
@app.route("/student/api/check-enrolled")
def enrolled():
        enrolled=StudentCourse.query.filter_by(student_id=session.get('student_id')).first()
        if (not enrolled):
            return jsonify({"status":0})
        else:
            return jsonify({"status":1,"coursename":enrolled.course.name,"semester":enrolled.course.semester})
@app.route("/teacher/api/delete-course",methods=['POST'])
def remove_course():
    try:
        data = request.get_json()
        course_name = data["course"]
        if not course_name:
            return jsonify({"error": "Course name is required"}), 400
        course = Course.query.filter_by(name=course_name,semester=data['semester']).first()
        studentcourse=StudentCourse.query.filter_by(course_id=course.id).all()
        subjects=Subject.query.filter_by(course_id=course.id).all()
        subject_ids=[subject.id for subject in subjects]
        studentsubjects = StudentSubject.query.filter(StudentSubject.subject_id.in_(subject_ids)).all()
        if course:
            for scourse in studentcourse:
                attendances=Attendance.query.filter_by(student_id=scourse.student_id).all()
                for attendance in attendances:
                    db.session.delete(attendance) 
            for sc in studentcourse :
                db.session.delete(sc)  
            for ss in studentsubjects:
                db.session.delete(ss)  
            for subject in subjects:
                db.session.delete(subject) 
            db.session.delete(course)  
            db.session.commit()
            return jsonify({"message": f"Course '{course_name}' deleted successfully!"})
        else:
            return jsonify({"error": "Course not found"}), 404
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
@app.route('/student/api/enroll', methods=['POST'])
def enroll_course():
    student_id = session.get('student_id')
    if not student_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    course_id = data['course_id']
    if not course_id:
        return jsonify({'error': 'Course ID is required'}), 400
    existing = StudentCourse.query.filter_by(student_id=student_id, course_id=course_id).first()
    if existing:
        return jsonify({'error': 'Already enrolled in course'}), 409
    new_enrollment = StudentCourse(student_id=student_id, course_id=course_id)
    db.session.add(new_enrollment)
    course = Course.query.get(course_id)
    subjects=Subject.query.filter_by(course_id=course_id,semester=course.semester).all()
    for subject in subjects:
        studentSubject = StudentSubject(student_id=student_id, subject_id=subject.id)
        db.session.add(studentSubject)
    db.session.commit()
    return jsonify({'message': 'Enrollment successful with relevant semester subjects'}),201
@app.route("/teacher/api/add-subject", methods=["POST"])
def add_subject():
    data = request.get_json()
    name = data.get("subject_name")
    course_id = data.get("course_id")
    semester = data.get("semester")
    teacher_id = session.get("teacher_id")
    if not all([name, course_id, semester, teacher_id]):
        return jsonify({"error": "All fields required"}), 400
    subject = Subject(name=name, course_id=course_id, semester=semester, teacher_id=teacher_id)
    db.session.add(subject)
    db.session.commit()
    return jsonify({"message": "Subject added", "subject": subject.to_dict()}), 201
@app.route("/get_students/<int:requested_course_id>")
def get_students(requested_course_id):
    teacher_id = session.get("teacher_id")
    teacher = TeacherAuth.query.get(teacher_id)
    if not teacher:
        return jsonify({"error": "Unauthorized access"}), 403
    teacher_subject = teacher.subject.lower()
    matching_subjects = Subject.query.filter_by(course_id=requested_course_id).all()
    matching_subject_ids = [
        subject.id for subject in matching_subjects
        if subject.name.lower() == teacher_subject
    ]
    print(matching_subject_ids)
    if not matching_subject_ids:
        return jsonify({"db":"Subject not MATCHED with the teacher expertise"})
    student_subjects = StudentSubject.query.filter(StudentSubject.subject_id.in_(matching_subject_ids)).all()
    student_ids = list(set([ss.student_id for ss in student_subjects]))
    studentRecords = StudentAuth.query.filter(StudentAuth.id.in_(student_ids)).all()
    return jsonify([
        {"id": s.id, "name": s.name, "enrollment": s.enrollment}
        for s in studentRecords
    ])
@app.route("/teacher/api/mark_attendance", methods=["POST"])
def mark_attendance():
    teacher_id=session.get('teacher_id')
    data = request.get_json()
    course_id = data["course_id"]
    subject_name = data["subject"]  
    attendance_data=data['attendance'] 
    teacher=TeacherAuth.query.get(teacher_id)
    course = Course.query.get(course_id)
    subject = Subject.query.filter_by(name=subject_name).first()
    if not course or not subject:
        return jsonify({"error": "Invalid course/subject"}), 404
    if not teacher:
        return jsonify({"error":"teacher not found"}),404
    if teacher.subject.lower() != subject.name.lower():
        return jsonify({"error":"unauthorized:You are not assigned to this subject"})
    for entry in attendance_data:
        attendance=Attendance(
            subject_id=subject.id,
            teacher_id=teacher_id,
            course_id=course_id,
            student_id=entry["student_id"],
            status=entry["status"],
            date=current_time.date(),
            time=current_time.time()
        )
        db.session.add(attendance)
    db.session.commit()
    return jsonify({"message": "Attendance submitted successfully"}),201
@app.route("/get_attendance")
def get_attendance():
    student_id = session.get('student_id')
    subjects = StudentSubject.query.filter_by(student_id=student_id).all()
    response = []
    tp = ta = tl = 0
    for ss in subjects:
        subject = Subject.query.get(ss.subject_id)
        attendances = Attendance.query.filter_by(student_id=student_id, subject_id=subject.id).all()
        attendances = Attendance.query.filter_by(student_id=student_id, subject_id=subject.id).all()
        attendance = Attendance.query.filter_by(student_id=student_id, subject_id=subject.id).first()
        total = len(attendances)
        present = sum(1 for a in attendances if a.status == "Present")
        absent = sum(1 for a in attendances if a.status == "Absent")
        late = sum(1 for a in attendances if a.status == "Late")
        tp += present
        ta += absent
        tl += late
        present_per = (present / total * 100) if total > 0 else 0
        absent_per = (absent / total * 100) if total > 0 else 0
        late_per = (late / total * 100) if total > 0 else 0
        teacher_name = attendance.get.name if attendance else "No attendance yet"
        response.append({
            "subject": subject.name,
            "course": Course.query.get(subject.course_id).name,
            "teacher": teacher_name,
            "semester": subject.semester,
            "date": [a.date.strftime("%d-%m-%Y") for a in attendances],
            "time": [a.time.strftime("%I:%M %p") for a in attendances],
            "status": [a.status for a in attendances],
            "day": [a.date.strftime("%A") for a in attendances],
            "present_Percentage": round(present_per, 2),
            "absent_Percentage": round(absent_per, 2),
            "late_Percentage": round(late_per, 2),
        })
    return jsonify({
        "data": response,
        "this_total_present": tp,
        "this_total_absent": ta,
        "this_total_late": tl
    }), 200
@app.route("/api/get_allstudents",methods=['POST'])
def get_allstudents():
    data=request.get_json()
    subject=data['ofsubject']
    course_id=data['courseId']
    subjectfromdb=Subject.query.filter_by(name=subject).first()
    subject_data=[]
    students=StudentCourse.query.filter_by(course_id=course_id).all()
    total_studentincourse=Course.query.filter_by(id=course_id).count()    
    for student in students:
            studentsName=student.student.name
            total=Attendance.query.filter_by(student_id=student.student_id,subject_id=subjectfromdb.id).count()
            present=Attendance.query.filter_by(student_id=student.student_id,subject_id=subjectfromdb.id,status="Present").count()
            absent=Attendance.query.filter_by(student_id=student.student_id,subject_id=subjectfromdb.id,status="Absent").count()
            late=Attendance.query.filter_by(student_id=student.student_id,subject_id=subjectfromdb.id,status="Late").count()
            present_per=(present/total*100) if total > 0 else 0
            absent_per=(absent/total*100) if total > 0 else 0
            late_per=(late/total*100) if total > 0 else 0
            subject_data.append({
                "total_student_count":total_studentincourse,
                "student_name":studentsName,
                "enrollment_num":student.student.enrollment,
                "present":round(present_per,2),
                "absent":round(absent_per,2),
                "late":round(late_per,2),
                "student_id":student.id
            })
    return jsonify({"message":"Db Responed and data sent to js","records":subject_data})
@app.route("/logout/student")
def logout_student():
    session.pop('student_id', None)
    return redirect(url_for('sauth'))
@app.route("/logout/teacher")
def logout_teacher():
    session.pop('teacher_id', None)
    return redirect(url_for('tauth'))
@app.route("/student/api/delete-account", methods=["POST"])
def delete_student_account():
    if 'student_id' in session:
        student_id = session['student_id']
        student = StudentAuth.query.get(student_id)
        attendances = Attendance.query.filter_by(student_id=student_id).all()
        for attendance in attendances:
            db.session.delete(attendance)
        studentCourses = StudentCourse.query.filter_by(student_id=student_id).all()
        for studentcourse in studentCourses:
            db.session.delete(studentcourse)
        studentSubjects = StudentSubject.query.filter_by(student_id=student_id).all()
        for studentsubject in studentSubjects:
            db.session.delete(studentsubject)
        if student:
            db.session.delete(student)
            db.session.commit()
            session.clear() 
            return jsonify({"message": "Account deleted successfully."}), 200
        return jsonify({"error": "Student not found."}), 404
    return jsonify({"error": "Not logged in."}), 401
if __name__ == '__main__':
    app.run(debug=True)
    