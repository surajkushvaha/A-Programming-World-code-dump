using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectK.Models
{
    public class Permissions
    {
        [Key]
        [ForeignKey("Role")]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        public bool CanViewFolder { get; set; }
        public bool CanViewFile { get; set; }
        public bool CanCreateFolder { get; set; }
        public bool CanCreateFile { get; set; }
        public bool CanDeleteFolder { get; set; }
        public bool CanDeleteFile { get; set; }
        public bool CanRenameFolder { get; set; }
        public bool CanRenameFile { get; set; }
        public bool CanUploadFile { get; set; }
        public bool CanUploadFolder { get; set; }
        public bool CanDownloadFile { get; set; }
        public bool CanDownloadFolder { get; set; }

        public virtual Roles? Role { get; set; }
    }
}
