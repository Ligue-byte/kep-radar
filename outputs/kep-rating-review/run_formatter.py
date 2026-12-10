import os,runpy,sys
# The bundled formatter assumes POSIX fchmod; Windows does not need this step.
if not hasattr(os,'fchmod'):
    os.fchmod=lambda fd,mode: None
formatter=sys.argv.pop(1)
sys.argv[0]=formatter
runpy.run_path(formatter,run_name='__main__')
